# Quick Start Guide

## Get Started in 3 Steps

### Step 1: Clone and Navigate
```bash
git clone https://github.com/STarLighTsMoveMenTs/HEALTH-SIDEMASAS.git
cd HEALTH-SIDEMASAS
```

### Step 2: Run the Demo
```bash
python3 health_ki_construct.py
```

### Step 3: Try the Examples
```bash
python3 examples.py
```

## Basic Usage

### Minimal Example
```python
from health_ki_construct import HealthKIConstruct

# Create the KI construct
ki = HealthKIConstruct()

# Add your health data
my_health = {
    'heart_rate': 72,
    'temperature': 36.8
}

# Get analysis
analysis = ki.process_health_data(my_health)

# View results
print(f"Status: {analysis.status}")
print(f"Risk: {analysis.risk_level}")
for rec in analysis.recommendations:
    print(f"  • {rec}")
```

### Running Tests
```bash
python3 -m unittest test_health_ki_construct.py -v
```

## Health Data Format

Provide health data as a dictionary with any of these fields:

```python
health_data = {
    'heart_rate': 75,                    # beats per minute
    'blood_pressure_systolic': 120,      # mmHg
    'blood_pressure_diastolic': 80,      # mmHg
    'temperature': 36.8,                 # Celsius
    'oxygen_saturation': 98.5,           # percentage
    'stress_level': 'LOW'                # LOW, MEDIUM, HIGH, SEVERE
}
```

All fields are optional - provide what you have available.

## What You Get

The system returns an analysis with:
- **Status**: Overall health assessment
- **Risk Level**: LOW, MEDIUM, or HIGH
- **Recommendations**: Actionable health advice
- **Insights**: Detailed analysis of your metrics

## Need Help?

- Read the full [README.md](README.md) for comprehensive documentation
- Check [DOCUMENTATION.md](DOCUMENTATION.md) for technical details
- Review [examples.py](examples.py) for more usage scenarios
- Run the tests to ensure everything works: `python3 -m unittest test_health_ki_construct.py -v`

## Important

⚠️ **Medical Disclaimer**: This is a monitoring tool, NOT a medical device. Always consult healthcare professionals for medical advice.

---

**Start monitoring your health with Knowledge Intelligence today!**
