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

using Microsoft.Extensions.Logging;
using Orchestration.Core.Interfaces;
using Orchestration.Core.Models;
using System.Threading.Tasks.Dataflow;

namespace Orchestration.Core.Services;

public class OrchestrationEngine : IOrchestrationEngine
{
    private readonly IWorkflowRepository _workflowRepository;
    private readonly IStepExecutor _stepExecutor;
    private readonly IWorkflowValidator _validator;
    private readonly ILogger<OrchestrationEngine> _logger;
    private readonly IServiceProvider _serviceProvider;

    public OrchestrationEngine(
        IWorkflowRepository workflowRepository,
        IStepExecutor stepExecutor,
        IWorkflowValidator validator,
        ILogger<OrchestrationEngine> logger,
        IServiceProvider serviceProvider)
    {
        _workflowRepository = workflowRepository;
        _stepExecutor = stepExecutor;
        _validator = validator;
        _logger = logger;
        _serviceProvider = serviceProvider;
    }

    public async Task<WorkflowDefinition> ExecuteWorkflowAsync(WorkflowDefinition workflow, CancellationToken cancellationToken = default)
    {
        _logger.LogInformation("Starting workflow execution: {WorkflowId}", workflow.Id);

        // Validate workflow
        var (isValid, errors) = await _validator.ValidateWorkflowAsync(workflow);
        if (!isValid)
        {
            workflow.Status = WorkflowStatus.Failed;
            _logger.LogError("Workflow validation failed: {Errors}", string.Join(", ", errors));
            return workflow;
        }

        workflow.Status = WorkflowStatus.Running;
        workflow.StartedAt = DateTime.UtcNow;
        await _workflowRepository.SaveWorkflowAsync(workflow);

        try
        {
            var context = new OrchestrationContext
            {
                WorkflowId = workflow.Id,
                CancellationToken = cancellationToken,
                ServiceProvider = _serviceProvider
            };

            await ExecuteStepsAsync(workflow, context);

            workflow.Status = WorkflowStatus.Completed;
            workflow.CompletedAt = DateTime.UtcNow;
            _logger.LogInformation("Workflow completed successfully: {WorkflowId}", workflow.Id);
        }
        catch (OperationCanceledException)
        {
            workflow.Status = WorkflowStatus.Cancelled;
            _logger.LogWarning("Workflow cancelled: {WorkflowId}", workflow.Id);
        }
        catch (Exception ex)
        {
            workflow.Status = WorkflowStatus.Failed;
            _logger.LogError(ex, "Workflow execution failed: {WorkflowId}", workflow.Id);
        }

        await _workflowRepository.SaveWorkflowAsync(workflow);
        return workflow;
    }

    public async Task<WorkflowDefinition> GetWorkflowStatusAsync(string workflowId)
    {
        var workflow = await _workflowRepository.GetWorkflowAsync(workflowId);
        return workflow ?? throw new ArgumentException($"Workflow not found: {workflowId}");
    }

    public async Task CancelWorkflowAsync(string workflowId)
    {
        await _workflowRepository.UpdateWorkflowStatusAsync(workflowId, WorkflowStatus.Cancelled);
        _logger.LogInformation("Workflow cancellation requested: {WorkflowId}", workflowId);
    }

    private async Task ExecuteStepsAsync(WorkflowDefinition workflow, OrchestrationContext context)
    {
        var stepGraph = BuildDependencyGraph(workflow.Steps);
        var executedSteps = new HashSet<string>();
        var completedSteps = new Dictionary<string, Dictionary<string, object>>();

        while (executedSteps.Count < workflow.Steps.Count)
        {
            var readySteps = workflow.Steps
                .Where(step => !executedSteps.Contains(step.Id) && 
                              step.Dependencies.All(dep => completedSteps.ContainsKey(dep)))
                .ToList();

            if (!readySteps.Any())
            {
                throw new InvalidOperationException("Circular dependency detected or invalid workflow structure");
            }

            var tasks = readySteps.Select(step => ExecuteStepWithContext(step, context, completedSteps));
            var results = await Task.WhenAll(tasks);

            foreach (var (step, result) in readySteps.Zip(results))
            {
                executedSteps.Add(step.Id);
                completedSteps[step.Id] = result;
                context.CancellationToken.ThrowIfCancellationRequested();
            }
        }
    }

    private async Task<Dictionary<string, object>> ExecuteStepWithContext(
        WorkflowStep step, 
        OrchestrationContext context,
        Dictionary<string, Dictionary<string, object>> completedSteps)
    {
        step.Status = WorkflowStatus.Running;
        step.StartTime = DateTime.UtcNow;

        try
        {
            // Merge parameters from dependencies
            var mergedParameters = new Dictionary<string, object>(step.Parameters);
            foreach (var dependency in step.Dependencies)
            {
                if (completedSteps.TryGetValue(dependency, out var depResults))
                {
                    foreach (var kvp in depResults)
                    {
                        mergedParameters[kvp.Key] = kvp.Value;
                    }
                }
            }

            var result = await _stepExecutor.ExecuteStepAsync(step, context);
            
            step.Results = result;
            step.Status = WorkflowStatus.Completed;
            step.EndTime = DateTime.UtcNow;

            return result;
        }
        catch (Exception ex)
        {
            step.Status = WorkflowStatus.Failed;
            step.ErrorMessage = ex.Message;
            step.EndTime = DateTime.UtcNow;
            throw;
        }
    }

    private Dictionary<string, List<string>> BuildDependencyGraph(List<WorkflowStep> steps)
    {
        return steps.ToDictionary(step => step.Id, step => step.Dependencies);
    }
}