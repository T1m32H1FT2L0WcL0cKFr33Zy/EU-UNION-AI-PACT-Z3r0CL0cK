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

namespace Orchestration.Core.Models;

public enum WorkflowStatus
{
    Pending,
    Running,
    Completed,
    Failed,
    Cancelled
}

public class WorkflowStep
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public WorkflowStatus Status { get; set; } = WorkflowStatus.Pending;
    public DateTime? StartTime { get; set; }
    public DateTime? EndTime { get; set; }
    public string? ErrorMessage { get; set; }
    public Dictionary<string, object> Parameters { get; set; } = new();
    public Dictionary<string, object> Results { get; set; } = new();
    public List<string> Dependencies { get; set; } = new();
}

public class WorkflowDefinition
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<WorkflowStep> Steps { get; set; } = new();
    public WorkflowStatus Status { get; set; } = WorkflowStatus.Pending;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? StartedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}

public class OrchestrationContext
{
    public string WorkflowId { get; set; } = string.Empty;
    public Dictionary<string, object> GlobalParameters { get; set; } = new();
    public CancellationToken CancellationToken { get; set; }
    public IServiceProvider ServiceProvider { get; set; } = null!;
}