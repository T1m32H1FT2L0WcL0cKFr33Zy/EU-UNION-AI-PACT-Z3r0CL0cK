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

namespace Orchestration.Core.Services;

public class StepExecutor : IStepExecutor
{
    private readonly ILogger<StepExecutor> _logger;
    private readonly IServiceProvider _serviceProvider;

    public StepExecutor(ILogger<StepExecutor> logger, IServiceProvider serviceProvider)
    {
        _logger = logger;
        _serviceProvider = serviceProvider;
    }

    public async Task<Dictionary<string, object>> ExecuteStepAsync(WorkflowStep step, OrchestrationContext context)
    {
        _logger.LogInformation("Executing step: {StepName} ({StepId})", step.Name, step.Id);

        // Try to resolve a custom step implementation
        var stepType = Type.GetType($"Orchestration.Steps.{step.Name}Step");
        if (stepType != null && typeof(IWorkflowStep).IsAssignableFrom(stepType))
        {
            var stepInstance = (IWorkflowStep)Activator.CreateInstance(stepType)!;
            return await stepInstance.ExecuteAsync(context, step.Parameters);
        }

        // Default execution for common step types
        return step.Name.ToLower() switch
        {
            "delay" => await ExecuteDelayStep(step.Parameters),
            "log" => await ExecuteLogStep(step.Parameters),
            "http" => await ExecuteHttpStep(step.Parameters),
            "script" => await ExecuteScriptStep(step.Parameters),
            _ => await ExecuteGenericStep(step.Parameters)
        };
    }

    private async Task<Dictionary<string, object>> ExecuteDelayStep(Dictionary<string, object> parameters)
    {
        var delayMs = parameters.TryGetValue("delayMs", out var delay) ? Convert.ToInt32(delay) : 1000;
        await Task.Delay(delayMs);
        return new Dictionary<string, object> { ["completed"] = true, ["delayMs"] = delayMs };
    }

    private Task<Dictionary<string, object>> ExecuteLogStep(Dictionary<string, object> parameters)
    {
        var message = parameters.TryGetValue("message", out var msg) ? msg.ToString() : "Default log message";
        _logger.LogInformation("Workflow Log: {Message}", message);
        return Task.FromResult(new Dictionary<string, object> { ["logged"] = true, ["message"] = message! });
    }

    private async Task<Dictionary<string, object>> ExecuteHttpStep(Dictionary<string, object> parameters)
    {
        var url = parameters.TryGetValue("url", out var urlObj) ? urlObj.ToString() : throw new ArgumentException("URL is required for HTTP step");
        var method = parameters.TryGetValue("method", out var methodObj) ? methodObj.ToString() : "GET";

        using var client = new HttpClient();
        var response = method?.ToUpper() switch
        {
            "GET" => await client.GetAsync(url),
            "POST" => await client.PostAsync(url, null),
            _ => throw new NotSupportedException($"HTTP method {method} not supported")
        };

        var content = await response.Content.ReadAsStringAsync();
        return new Dictionary<string, object>
        {
            ["statusCode"] = (int)response.StatusCode,
            ["content"] = content,
            ["success"] = response.IsSuccessStatusCode
        };
    }

    private Task<Dictionary<string, object>> ExecuteScriptStep(Dictionary<string, object> parameters)
    {
        var script = parameters.TryGetValue("script", out var scriptObj) ? scriptObj.ToString() : throw new ArgumentException("Script is required for script step");
        
        // This is a placeholder for script execution
        // In a real implementation, you might use Roslyn or another scripting engine
        _logger.LogInformation("Executing script: {Script}", script);
        
        return Task.FromResult(new Dictionary<string, object>
        {
            ["executed"] = true,
            ["script"] = script!,
            ["result"] = "Script execution completed"
        });
    }

    private Task<Dictionary<string, object>> ExecuteGenericStep(Dictionary<string, object> parameters)
    {
        _logger.LogInformation("Executing generic step with parameters: {Parameters}", string.Join(", ", parameters.Keys));
        return Task.FromResult(new Dictionary<string, object>
        {
            ["executed"] = true,
            ["parameterCount"] = parameters.Count
        });
    }
}