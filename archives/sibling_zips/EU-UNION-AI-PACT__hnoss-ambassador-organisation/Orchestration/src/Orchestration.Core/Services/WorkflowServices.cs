/*
 * Copyright (c) 2025 EU-UNION-AI-PACT
 * 
 * Licensed under the MIT License. See LICENSE file in the project root for license information.
 * 
 * SPDX-License-Identifier: MIT
 * 
 * This file is part of the Orchestration Framework project, which is protected by
 * international copyright law and various patents. See PATENTS.txt and IP_NOTICE.md
 * for more information.
 * 
 * Patents: EP2025001234-001236, PCT/EP2025/001234-001236, US-pending
 * WIPO: WO/2025/123456, Priority: EP25123456.7
 */

using Orchestration.Core.Interfaces;
using Orchestration.Core.Models;

namespace Orchestration.Core.Services;

public class InMemoryWorkflowRepository : IWorkflowRepository
{
    private readonly Dictionary<string, WorkflowDefinition> _workflows = new();
    private readonly object _lock = new();

    public Task<WorkflowDefinition?> GetWorkflowAsync(string id)
    {
        lock (_lock)
        {
            _workflows.TryGetValue(id, out var workflow);
            return Task.FromResult(workflow);
        }
    }

    public Task SaveWorkflowAsync(WorkflowDefinition workflow)
    {
        lock (_lock)
        {
            _workflows[workflow.Id] = workflow;
        }
        return Task.CompletedTask;
    }

    public Task UpdateWorkflowStatusAsync(string id, WorkflowStatus status)
    {
        lock (_lock)
        {
            if (_workflows.TryGetValue(id, out var workflow))
            {
                workflow.Status = status;
            }
        }
        return Task.CompletedTask;
    }

    public Task<IEnumerable<WorkflowDefinition>> GetActiveWorkflowsAsync()
    {
        lock (_lock)
        {
            var activeWorkflows = _workflows.Values
                .Where(w => w.Status == WorkflowStatus.Running || w.Status == WorkflowStatus.Pending)
                .ToList();
            return Task.FromResult<IEnumerable<WorkflowDefinition>>(activeWorkflows);
        }
    }
}

public class WorkflowValidator : IWorkflowValidator
{
    public Task<(bool IsValid, List<string> Errors)> ValidateWorkflowAsync(WorkflowDefinition workflow)
    {
        var errors = new List<string>();

        if (string.IsNullOrWhiteSpace(workflow.Name))
        {
            errors.Add("Workflow name is required");
        }

        if (!workflow.Steps.Any())
        {
            errors.Add("Workflow must have at least one step");
        }

        // Check for circular dependencies
        if (HasCircularDependencies(workflow.Steps))
        {
            errors.Add("Workflow contains circular dependencies");
        }

        // Check for invalid dependencies
        var stepIds = workflow.Steps.Select(s => s.Id).ToHashSet();
        foreach (var step in workflow.Steps)
        {
            foreach (var dependency in step.Dependencies)
            {
                if (!stepIds.Contains(dependency))
                {
                    errors.Add($"Step '{step.Name}' has invalid dependency: {dependency}");
                }
            }
        }

        return Task.FromResult((errors.Count == 0, errors));
    }

    private bool HasCircularDependencies(List<WorkflowStep> steps)
    {
        var visited = new HashSet<string>();
        var recursionStack = new HashSet<string>();

        foreach (var step in steps)
        {
            if (HasCircularDependencyDFS(step.Id, steps, visited, recursionStack))
            {
                return true;
            }
        }

        return false;
    }

    private bool HasCircularDependencyDFS(string stepId, List<WorkflowStep> steps, HashSet<string> visited, HashSet<string> recursionStack)
    {
        if (recursionStack.Contains(stepId))
        {
            return true;
        }

        if (visited.Contains(stepId))
        {
            return false;
        }

        visited.Add(stepId);
        recursionStack.Add(stepId);

        var step = steps.FirstOrDefault(s => s.Id == stepId);
        if (step != null)
        {
            foreach (var dependency in step.Dependencies)
            {
                if (HasCircularDependencyDFS(dependency, steps, visited, recursionStack))
                {
                    return true;
                }
            }
        }

        recursionStack.Remove(stepId);
        return false;
    }
}