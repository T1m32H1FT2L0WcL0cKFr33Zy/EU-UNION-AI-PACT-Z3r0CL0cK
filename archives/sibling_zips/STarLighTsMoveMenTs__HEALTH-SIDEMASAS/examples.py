"""
Example usage scenarios for HEALTH-SIDEMASAS KI Technology Construct
"""

from health_ki_construct import HealthKIConstruct
import json


def example_1_basic_monitoring():
    """Example 1: Basic health monitoring"""
    print("\n" + "="*60)
    print("Example 1: Basic Health Monitoring")
    print("="*60)
    
    ki = HealthKIConstruct()
    
    # Single health check
    health_data = {
        'heart_rate': 72,
        'blood_pressure_systolic': 118,
        'blood_pressure_diastolic': 78,
        'temperature': 36.6,
        'oxygen_saturation': 98.2,
        'stress_level': 'LOW'
    }
    
    analysis = ki.process_health_data(health_data)
    
    print(f"\nHealth Status: {analysis.status}")
    print(f"Risk Level: {analysis.risk_level}")
    print("\nRecommendations:")
    for rec in analysis.recommendations:
        print(f"  • {rec}")
    
    ki.shutdown()


def example_2_continuous_monitoring():
    """Example 2: Continuous monitoring over time"""
    print("\n" + "="*60)
    print("Example 2: Continuous Monitoring")
    print("="*60)
    
    ki = HealthKIConstruct()
    
    # Simulate multiple readings throughout the day
    daily_readings = [
        {'heart_rate': 65, 'temperature': 36.5, 'oxygen_saturation': 98.0},  # Morning
        {'heart_rate': 85, 'temperature': 37.0, 'oxygen_saturation': 97.5},  # Noon
        {'heart_rate': 78, 'temperature': 36.8, 'oxygen_saturation': 98.2},  # Evening
    ]
    
    print("\nProcessing daily health readings...")
    for i, reading in enumerate(daily_readings, 1):
        print(f"\nReading {i}:")
        analysis = ki.process_health_data(reading)
        print(f"  Status: {analysis.status}")
        print(f"  Risk: {analysis.risk_level}")
    
    # Generate comprehensive report
    print("\n" + "-"*60)
    report = ki.get_health_report()
    print(f"\nTotal Records Processed: {report['total_records']}")
    print(f"System Status: {report['system_status']}")
    
    ki.shutdown()


def example_3_abnormal_readings():
    """Example 3: Handling abnormal health readings"""
    print("\n" + "="*60)
    print("Example 3: Abnormal Health Readings Detection")
    print("="*60)
    
    ki = HealthKIConstruct()
    
    # Simulate concerning health data
    abnormal_data = {
        'heart_rate': 115,
        'blood_pressure_systolic': 155,
        'blood_pressure_diastolic': 98,
        'temperature': 38.7,
        'oxygen_saturation': 93.5,
        'stress_level': 'HIGH'
    }
    
    print("\nAnalyzing concerning health metrics...")
    analysis = ki.process_health_data(abnormal_data)
    
    print(f"\n⚠️  Health Status: {analysis.status}")
    print(f"⚠️  Risk Level: {analysis.risk_level}")
    
    print("\n🔔 URGENT RECOMMENDATIONS:")
    for rec in analysis.recommendations:
        print(f"  • {rec}")
    
    print("\n📊 Insights:")
    for insight in analysis.insights:
        print(f"  • {insight}")
    
    ki.shutdown()


def example_4_data_export():
    """Example 4: Exporting health data"""
    print("\n" + "="*60)
    print("Example 4: Data Export")
    print("="*60)
    
    ki = HealthKIConstruct()
    
    # Add multiple health records
    records = [
        {'heart_rate': 70, 'temperature': 36.5},
        {'heart_rate': 75, 'temperature': 36.7},
        {'heart_rate': 68, 'temperature': 36.4},
    ]
    
    for record in records:
        ki.process_health_data(record)
    
    # Export data
    export_file = '/tmp/health_data_export.json'
    ki.analyzer.export_data(export_file)
    
    print(f"\n✓ Health data exported to: {export_file}")
    print(f"✓ Total records exported: {len(records)}")
    
    # Read and display exported data
    with open(export_file, 'r') as f:
        exported_data = json.load(f)
    
    print(f"✓ Export contains {len(exported_data['health_records'])} health records")
    print(f"✓ Export contains {len(exported_data['analysis_history'])} analysis results")
    
    ki.shutdown()


def example_5_partial_data():
    """Example 5: Handling partial health data"""
    print("\n" + "="*60)
    print("Example 5: Partial Health Data")
    print("="*60)
    
    ki = HealthKIConstruct()
    
    # Only heart rate available
    partial_data_1 = {'heart_rate': 82}
    
    # Only blood pressure available
    partial_data_2 = {
        'blood_pressure_systolic': 125,
        'blood_pressure_diastolic': 82
    }
    
    # Only temperature available
    partial_data_3 = {'temperature': 37.1}
    
    print("\nAnalyzing partial health data...")
    
    print("\n1. Heart rate only:")
    analysis1 = ki.process_health_data(partial_data_1)
    print(f"   Status: {analysis1.status}")
    
    print("\n2. Blood pressure only:")
    analysis2 = ki.process_health_data(partial_data_2)
    print(f"   Status: {analysis2.status}")
    
    print("\n3. Temperature only:")
    analysis3 = ki.process_health_data(partial_data_3)
    print(f"   Status: {analysis3.status}")
    
    print("\n✓ System successfully handles incomplete data sets")
    
    ki.shutdown()


def example_6_comprehensive_report():
    """Example 6: Generating comprehensive health report"""
    print("\n" + "="*60)
    print("Example 6: Comprehensive Health Report")
    print("="*60)
    
    ki = HealthKIConstruct()
    
    # Add various health readings
    readings = [
        {
            'heart_rate': 72,
            'blood_pressure_systolic': 120,
            'blood_pressure_diastolic': 80,
            'temperature': 36.8,
            'oxygen_saturation': 98.5,
            'stress_level': 'LOW'
        },
        {
            'heart_rate': 105,
            'blood_pressure_systolic': 138,
            'blood_pressure_diastolic': 88,
            'temperature': 37.3,
            'oxygen_saturation': 97.0,
            'stress_level': 'MEDIUM'
        }
    ]
    
    for reading in readings:
        ki.process_health_data(reading)
    
    # Generate and display comprehensive report
    report = ki.get_health_report()
    
    print("\n" + "="*60)
    print("COMPREHENSIVE HEALTH REPORT")
    print("="*60)
    print(json.dumps(report, indent=2))
    
    ki.shutdown()


def main():
    """Run all examples"""
    print("\n" + "🏥"*30)
    print("HEALTH-SIDEMASAS KI Technology Construct")
    print("Example Usage Scenarios")
    print("🏥"*30)
    
    example_1_basic_monitoring()
    example_2_continuous_monitoring()
    example_3_abnormal_readings()
    example_4_data_export()
    example_5_partial_data()
    example_6_comprehensive_report()
    
    print("\n" + "="*60)
    print("All examples completed successfully!")
    print("="*60 + "\n")


if __name__ == "__main__":
    main()
