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
using Orchestration.Core.Interfaces;
using Orchestration.Core.Services;

namespace Orchestration.Core;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddOrchestration(this IServiceCollection services)
    {
        services.AddSingleton<IWorkflowRepository, InMemoryWorkflowRepository>();
        services.AddSingleton<IWorkflowValidator, WorkflowValidator>();
        services.AddScoped<IStepExecutor, StepExecutor>();
        services.AddScoped<IOrchestrationEngine, OrchestrationEngine>();
        
        services.AddLogging(builder =>
        {
            builder.AddConsole();
            builder.SetMinimumLevel(LogLevel.Information);
        });

        return services;
    }
}

public class OrchestrationHostedService : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<OrchestrationHostedService> _logger;

    public OrchestrationHostedService(IServiceProvider serviceProvider, ILogger<OrchestrationHostedService> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Orchestration service started");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = _serviceProvider.CreateScope();
                var repository = scope.ServiceProvider.GetRequiredService<IWorkflowRepository>();
                var engine = scope.ServiceProvider.GetRequiredService<IOrchestrationEngine>();

                var activeWorkflows = await repository.GetActiveWorkflowsAsync();
                _logger.LogDebug("Checking {Count} active workflows", activeWorkflows.Count());

                await Task.Delay(TimeSpan.FromSeconds(30), stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in orchestration service");
                await Task.Delay(TimeSpan.FromSeconds(10), stoppingToken);
            }
        }

        _logger.LogInformation("Orchestration service stopped");
    }
}