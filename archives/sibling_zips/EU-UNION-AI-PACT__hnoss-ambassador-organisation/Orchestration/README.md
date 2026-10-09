# Orchestration Framework

A .NET 8 orchestration framework for workflow management and step-by-step process execution.

## Features

- **Workflow Definition**: Define complex workflows with multiple steps and dependencies
- **Dependency Management**: Automatic resolution of step dependencies with cycle detection
- **Parallel Execution**: Execute independent steps in parallel for optimal performance
- **Extensible Step Types**: Support for custom step implementations
- **Built-in Step Types**: Log, Delay, HTTP, and Script steps included
- **Status Tracking**: Real-time workflow and step status monitoring
- **Error Handling**: Comprehensive error handling and recovery mechanisms
- **Cancellation Support**: Workflow cancellation with proper cleanup

## Quick Start

### 1. Build the Solution

```bash
cd Orchestration
dotnet build
```

### 2. Run the Console Demo

```bash
cd src/Orchestration.Console
dotnet run
```

### 3. Create Your Own Workflow

```csharp
using Orchestration.Core;
using Orchestration.Core.Models;

var workflow = new WorkflowDefinition
{
    Name = "My Workflow",
    Description = "Custom workflow example",
    Steps = new List<WorkflowStep>
    {
        new WorkflowStep
        {
            Id = "step1",
            Name = "log",
            Parameters = new Dictionary<string, object>
            {
                ["message"] = "Hello, Orchestration!"
            }
        }
    }
};

// Execute the workflow
var engine = serviceProvider.GetRequiredService<IOrchestrationEngine>();
var result = await engine.ExecuteWorkflowAsync(workflow);
```

## Project Structure

```
Orchestration/
├── src/
│   ├── Orchestration.Core/           # Core orchestration library
│   │   ├── Interfaces/               # Service interfaces
│   │   ├── Models/                   # Data models
│   │   └── Services/                 # Service implementations
│   └── Orchestration.Console/        # Console demo application
├── tests/                            # Unit tests (to be added)
└── Orchestration.sln                 # Solution file
```

## Built-in Step Types

### Log Step
```csharp
new WorkflowStep
{
    Name = "log",
    Parameters = new Dictionary<string, object>
    {
        ["message"] = "Your log message here"
    }
}
```

### Delay Step
```csharp
new WorkflowStep
{
    Name = "delay",
    Parameters = new Dictionary<string, object>
    {
        ["delayMs"] = 5000 // 5 seconds
    }
}
```

### HTTP Step
```csharp
new WorkflowStep
{
    Name = "http",
    Parameters = new Dictionary<string, object>
    {
        ["url"] = "https://api.example.com/data",
        ["method"] = "GET"
    }
}
```

## Extending with Custom Steps

Implement the `IWorkflowStep` interface:

```csharp
public class CustomStep : IWorkflowStep
{
    public string Name => "custom";

    public async Task<Dictionary<string, object>> ExecuteAsync(
        OrchestrationContext context, 
        Dictionary<string, object> parameters)
    {
        // Your custom logic here
        return new Dictionary<string, object>
        {
            ["result"] = "Custom step completed"
        };
    }
}
```

## Dependency Injection Setup

```csharp
services.AddOrchestration();
services.AddHostedService<OrchestrationHostedService>();
```

## License

This project is licensed under the MIT License.