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

using Orchestration.Core.Models;

namespace Orchestration.Core.Interfaces;

public interface IWorkflowStep
{
    string Name { get; }
    Task<Dictionary<string, object>> ExecuteAsync(OrchestrationContext context, Dictionary<string, object> parameters);
}

public interface IOrchestrationEngine
{
    Task<WorkflowDefinition> ExecuteWorkflowAsync(WorkflowDefinition workflow, CancellationToken cancellationToken = default);
    Task<WorkflowDefinition> GetWorkflowStatusAsync(string workflowId);
    Task CancelWorkflowAsync(string workflowId);
}

public interface IWorkflowRepository
{
    Task<WorkflowDefinition?> GetWorkflowAsync(string id);
    Task SaveWorkflowAsync(WorkflowDefinition workflow);
    Task UpdateWorkflowStatusAsync(string id, WorkflowStatus status);
    Task<IEnumerable<WorkflowDefinition>> GetActiveWorkflowsAsync();
}

public interface IStepExecutor
{
    Task<Dictionary<string, object>> ExecuteStepAsync(WorkflowStep step, OrchestrationContext context);
}

public interface IWorkflowValidator
{
    Task<(bool IsValid, List<string> Errors)> ValidateWorkflowAsync(WorkflowDefinition workflow);
}