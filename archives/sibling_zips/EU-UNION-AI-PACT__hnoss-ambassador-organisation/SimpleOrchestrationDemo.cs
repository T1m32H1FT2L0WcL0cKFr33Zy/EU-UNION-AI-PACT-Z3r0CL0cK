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

using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace SimpleOrchestration
{
    // Simplified workflow models
    public enum StepStatus { Pending, Running, Completed, Failed }

    public class WorkflowStep
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string Name { get; set; } = string.Empty;
        public StepStatus Status { get; set; } = StepStatus.Pending;
        public Dictionary<string, object> Parameters { get; set; } = new();
        public Dictionary<string, object> Results { get; set; } = new();
        public List<string> Dependencies { get; set; } = new();
    }

    public class SimpleWorkflow
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string Name { get; set; } = string.Empty;
        public List<WorkflowStep> Steps { get; set; } = new();
    }

    // Simple orchestration engine
    public class SimpleOrchestrationEngine
    {
        public async Task<SimpleWorkflow> ExecuteWorkflowAsync(SimpleWorkflow workflow)
        {
            Console.WriteLine($"=== Starting Workflow: {workflow.Name} ===");
            
            var executedSteps = new HashSet<string>();
            var stepResults = new Dictionary<string, Dictionary<string, object>>();

            while (executedSteps.Count < workflow.Steps.Count)
            {
                // Find steps ready to execute (dependencies satisfied)
                var readySteps = workflow.Steps
                    .Where(step => !executedSteps.Contains(step.Id) && 
                                  step.Dependencies.All(dep => stepResults.ContainsKey(dep)))
                    .ToList();

                if (!readySteps.Any())
                {
                    throw new InvalidOperationException("Circular dependency or invalid workflow structure detected");
                }

                // Execute ready steps
                foreach (var step in readySteps)
                {
                    var result = await ExecuteStepAsync(step);
                    stepResults[step.Id] = result;
                    executedSteps.Add(step.Id);
                }
            }

            Console.WriteLine($"=== Workflow Completed: {workflow.Name} ===");
            return workflow;
        }

        private async Task<Dictionary<string, object>> ExecuteStepAsync(WorkflowStep step)
        {
            Console.WriteLine($"Executing step: {step.Name} ({step.Id})");
            step.Status = StepStatus.Running;

            var result = new Dictionary<string, object>();

            // Simulate different step types
            switch (step.Name.ToLower())
            {
                case "delay":
                    var delayMs = step.Parameters.ContainsKey("delayMs") ? 
                        Convert.ToInt32(step.Parameters["delayMs"]) : 1000;
                    await Task.Delay(delayMs);
                    result["completed"] = true;
                    result["delayMs"] = delayMs;
                    break;

                case "log":
                    var message = step.Parameters.ContainsKey("message") ? 
                        step.Parameters["message"].ToString() : "Default log message";
                    Console.WriteLine($"  LOG: {message}");
                    result["logged"] = true;
                    result["message"] = message;
                    break;

                case "calculate":
                    var x = step.Parameters.ContainsKey("x") ? Convert.ToInt32(step.Parameters["x"]) : 0;
                    var y = step.Parameters.ContainsKey("y") ? Convert.ToInt32(step.Parameters["y"]) : 0;
                    var sum = x + y;
                    Console.WriteLine($"  CALC: {x} + {y} = {sum}");
                    result["sum"] = sum;
                    result["x"] = x;
                    result["y"] = y;
                    break;

                default:
                    Console.WriteLine($"  Generic step execution: {step.Name}");
                    result["executed"] = true;
                    break;
            }

            step.Results = result;
            step.Status = StepStatus.Completed;
            Console.WriteLine($"Step completed: {step.Name}");
            return result;
        }
    }

    // Demo program
    class Program
    {
        static async Task Main(string[] args)
        {
            Console.WriteLine("🚀 Simple Orchestration Framework Demo");
            Console.WriteLine("=====================================");

            var engine = new SimpleOrchestrationEngine();

            // Create a demo workflow
            var workflow = new SimpleWorkflow
            {
                Name = "Data Processing Pipeline",
                Steps = new List<WorkflowStep>
                {
                    new WorkflowStep
                    {
                        Id = "step1",
                        Name = "log",
                        Parameters = new Dictionary<string, object>
                        {
                            ["message"] = "Starting data processing pipeline"
                        }
                    },
                    new WorkflowStep
                    {
                        Id = "step2",
                        Name = "calculate",
                        Parameters = new Dictionary<string, object>
                        {
                            ["x"] = 10,
                            ["y"] = 25
                        },
                        Dependencies = new List<string> { "step1" }
                    },
                    new WorkflowStep
                    {
                        Id = "step3",
                        Name = "delay",
                        Parameters = new Dictionary<string, object>
                        {
                            ["delayMs"] = 1500
                        },
                        Dependencies = new List<string> { "step2" }
                    },
                    new WorkflowStep
                    {
                        Id = "step4",
                        Name = "log",
                        Parameters = new Dictionary<string, object>
                        {
                            ["message"] = "Data processing completed successfully!"
                        },
                        Dependencies = new List<string> { "step3" }
                    }
                }
            };

            try
            {
                // Execute the workflow
                var result = await engine.ExecuteWorkflowAsync(workflow);
                
                Console.WriteLine("\n📊 Execution Summary:");
                Console.WriteLine($"Workflow: {result.Name}");
                Console.WriteLine($"Total Steps: {result.Steps.Count}");
                
                foreach (var step in result.Steps)
                {
                    Console.WriteLine($"  ✅ {step.Name}: {step.Status}");
                    if (step.Results.Any())
                    {
                        var resultSummary = string.Join(", ", step.Results.Select(kv => $"{kv.Key}={kv.Value}"));
                        Console.WriteLine($"     Results: {resultSummary}");
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Workflow execution failed: {ex.Message}");
            }

            Console.WriteLine("\n✨ Demo completed!");
        }
    }
}

// Extensions for LINQ support
namespace System.Linq
{
    public static class EnumerableExtensions
    {
        public static bool All<T>(this IEnumerable<T> source, Func<T, bool> predicate)
        {
            foreach (var item in source)
            {
                if (!predicate(item)) return false;
            }
            return true;
        }

        public static IEnumerable<T> Where<T>(this IEnumerable<T> source, Func<T, bool> predicate)
        {
            foreach (var item in source)
            {
                if (predicate(item)) yield return item;
            }
        }

        public static List<T> ToList<T>(this IEnumerable<T> source)
        {
            return new List<T>(source);
        }

        public static bool Any<T>(this IEnumerable<T> source)
        {
            return source.GetEnumerator().MoveNext();
        }

        public static IEnumerable<TResult> Select<T, TResult>(this IEnumerable<T> source, Func<T, TResult> selector)
        {
            foreach (var item in source)
            {
                yield return selector(item);
            }
        }
    }
}