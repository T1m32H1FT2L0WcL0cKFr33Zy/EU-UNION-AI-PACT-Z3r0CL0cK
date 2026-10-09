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

using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Orchestration.Core;
using Orchestration.Core.Interfaces;
using Orchestration.Core.Models;

namespace Orchestration.Console;

class Program
{
    static async Task Main(string[] args)
    {
        var host = Host.CreateDefaultBuilder(args)
            .ConfigureServices((context, services) =>
            {
                services.AddOrchestration();
                services.AddHostedService<OrchestrationHostedService>();
            })
            .Build();

        // Demonstrate orchestration usage
        await DemonstrateOrchestration(host.Services);

        // Start the hosted service
        await host.RunAsync();
    }

    static async Task DemonstrateOrchestration(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var engine = scope.ServiceProvider.GetRequiredService<IOrchestrationEngine>();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();

        logger.LogInformation("=== Orchestration Demo Started ===");

        // Create a sample workflow
        var workflow = new WorkflowDefinition
        {
            Name = "Sample Data Processing Workflow",
            Description = "A demo workflow showing orchestration capabilities",
            Steps = new List<WorkflowStep>
            {
                new WorkflowStep
                {
                    Id = "step1",
                    Name = "log",
                    Description = "Initial logging step",
                    Parameters = new Dictionary<string, object>
                    {
                        ["message"] = "Starting data processing workflow"
                    }
                },
                new WorkflowStep
                {
                    Id = "step2",
                    Name = "delay",
                    Description = "Simulate data preparation",
                    Parameters = new Dictionary<string, object>
                    {
                        ["delayMs"] = 2000
                    },
                    Dependencies = new List<string> { "step1" }
                },
                new WorkflowStep
                {
                    Id = "step3",
                    Name = "http",
                    Description = "Fetch external data",
                    Parameters = new Dictionary<string, object>
                    {
                        ["url"] = "https://api.github.com/repos/microsoft/vscode",
                        ["method"] = "GET"
                    },
                    Dependencies = new List<string> { "step2" }
                },
                new WorkflowStep
                {
                    Id = "step4",
                    Name = "log",
                    Description = "Process completion log",
                    Parameters = new Dictionary<string, object>
                    {
                        ["message"] = "Workflow execution completed successfully"
                    },
                    Dependencies = new List<string> { "step3" }
                }
            }
        };

        try
        {
            logger.LogInformation("Executing workflow: {WorkflowName}", workflow.Name);
            var result = await engine.ExecuteWorkflowAsync(workflow);
            
            logger.LogInformation("Workflow Status: {Status}", result.Status);
            logger.LogInformation("Started: {StartTime}", result.StartedAt);
            logger.LogInformation("Completed: {EndTime}", result.CompletedAt);

            foreach (var step in result.Steps)
            {
                logger.LogInformation("Step {StepName}: {Status} (Duration: {Duration}ms)", 
                    step.Name, 
                    step.Status,
                    step.EndTime.HasValue && step.StartTime.HasValue 
                        ? (step.EndTime.Value - step.StartTime.Value).TotalMilliseconds 
                        : 0);
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Workflow execution failed");
        }

        logger.LogInformation("=== Orchestration Demo Completed ===");
    }
}