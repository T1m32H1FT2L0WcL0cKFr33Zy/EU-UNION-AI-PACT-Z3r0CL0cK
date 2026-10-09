#!/usr/bin/env python3
"""
HEALTH-SIDEMASAS: KI Technology Construct
A Knowledge Intelligence system for health monitoring and analysis
"""

import json
import datetime
from typing import Dict, List, Optional
from dataclasses import dataclass, asdict


@dataclass
class HealthMetrics:
    """Core health metrics data structure"""
    timestamp: str
    heart_rate: Optional[int] = None
    blood_pressure_systolic: Optional[int] = None
    blood_pressure_diastolic: Optional[int] = None
    temperature: Optional[float] = None
    oxygen_saturation: Optional[float] = None
    stress_level: Optional[str] = None
    
    def to_dict(self) -> Dict:
        return asdict(self)


@dataclass
class HealthAnalysis:
    """AI-powered health analysis results"""
    status: str
    risk_level: str
    recommendations: List[str]
    insights: List[str]
    
    def to_dict(self) -> Dict:
        return asdict(self)


class KIHealthAnalyzer:
    """Knowledge Intelligence Health Analyzer"""
    
    def __init__(self):
        self.health_records: List[HealthMetrics] = []
        self.analysis_history: List[HealthAnalysis] = []
    
    def add_metrics(self, metrics: HealthMetrics) -> None:
        """Add new health metrics to the system"""
        self.health_records.append(metrics)
    
    def analyze_health(self, metrics: HealthMetrics) -> HealthAnalysis:
        """
        Perform AI-powered health analysis on metrics
        Uses knowledge intelligence algorithms to assess health status
        """
        recommendations = []
        insights = []
        risk_level = "LOW"
        status = "HEALTHY"
        
        # Heart rate analysis
        if metrics.heart_rate:
            if metrics.heart_rate > 100:
                risk_level = "MEDIUM"
                status = "ELEVATED_HEART_RATE"
                recommendations.append("Monitor heart rate regularly")
                insights.append(f"Heart rate of {metrics.heart_rate} bpm is elevated")
            elif metrics.heart_rate < 60:
                insights.append(f"Heart rate of {metrics.heart_rate} bpm is below normal range")
            else:
                insights.append("Heart rate within normal range")
        
        # Blood pressure analysis
        if metrics.blood_pressure_systolic and metrics.blood_pressure_diastolic:
            if metrics.blood_pressure_systolic > 140 or metrics.blood_pressure_diastolic > 90:
                risk_level = "HIGH"
                status = "HYPERTENSION_DETECTED"
                recommendations.append("Consult healthcare provider immediately")
                recommendations.append("Reduce salt intake and monitor blood pressure")
                insights.append("Blood pressure indicates hypertension")
            elif metrics.blood_pressure_systolic > 130 or metrics.blood_pressure_diastolic > 85:
                risk_level = "MEDIUM"
                recommendations.append("Monitor blood pressure regularly")
                insights.append("Blood pressure is in pre-hypertension range")
            else:
                insights.append("Blood pressure within normal range")
        
        # Temperature analysis
        if metrics.temperature:
            if metrics.temperature > 38.0:
                risk_level = max(risk_level, "MEDIUM", key=lambda x: ["LOW", "MEDIUM", "HIGH"].index(x))
                status = "FEVER_DETECTED"
                recommendations.append("Rest and stay hydrated")
                recommendations.append("Monitor temperature regularly")
                insights.append(f"Temperature of {metrics.temperature}°C indicates fever")
            elif metrics.temperature < 36.0:
                insights.append("Temperature is below normal range")
            else:
                insights.append("Temperature within normal range")
        
        # Oxygen saturation analysis
        if metrics.oxygen_saturation:
            if metrics.oxygen_saturation < 95:
                risk_level = "HIGH"
                status = "LOW_OXYGEN"
                recommendations.append("Seek immediate medical attention")
                insights.append(f"Oxygen saturation of {metrics.oxygen_saturation}% is critically low")
            else:
                insights.append("Oxygen saturation within normal range")
        
        # Stress level analysis
        if metrics.stress_level:
            if metrics.stress_level.upper() in ["HIGH", "SEVERE"]:
                risk_level = max(risk_level, "MEDIUM", key=lambda x: ["LOW", "MEDIUM", "HIGH"].index(x))
                recommendations.append("Practice stress management techniques")
                recommendations.append("Consider mindfulness or meditation")
                insights.append("Elevated stress levels detected")
        
        if not recommendations:
            recommendations.append("Continue maintaining healthy lifestyle")
        
        analysis = HealthAnalysis(
            status=status,
            risk_level=risk_level,
            recommendations=recommendations,
            insights=insights
        )
        
        self.analysis_history.append(analysis)
        return analysis
    
    def generate_report(self) -> Dict:
        """Generate comprehensive health report"""
        if not self.health_records:
            return {"error": "No health records available"}
        
        latest_metrics = self.health_records[-1]
        latest_analysis = self.analyze_health(latest_metrics)
        
        report = {
            "generated_at": datetime.datetime.now().isoformat(),
            "total_records": len(self.health_records),
            "latest_metrics": latest_metrics.to_dict(),
            "analysis": latest_analysis.to_dict(),
            "system_status": "OPERATIONAL"
        }
        
        return report
    
    def export_data(self, filename: str) -> None:
        """Export health data to JSON file"""
        data = {
            "health_records": [record.to_dict() for record in self.health_records],
            "analysis_history": [analysis.to_dict() for analysis in self.analysis_history]
        }
        
        with open(filename, 'w') as f:
            json.dump(data, f, indent=2)


class HealthKIConstruct:
    """Main KI Technology Construct for Health Monitoring"""
    
    def __init__(self):
        self.analyzer = KIHealthAnalyzer()
        self.active = True
        print("HEALTH-SIDEMASAS KI Technology Construct Initialized")
    
    def process_health_data(self, metrics_dict: Dict) -> HealthAnalysis:
        """Process incoming health data"""
        metrics = HealthMetrics(
            timestamp=metrics_dict.get('timestamp', datetime.datetime.now().isoformat()),
            heart_rate=metrics_dict.get('heart_rate'),
            blood_pressure_systolic=metrics_dict.get('blood_pressure_systolic'),
            blood_pressure_diastolic=metrics_dict.get('blood_pressure_diastolic'),
            temperature=metrics_dict.get('temperature'),
            oxygen_saturation=metrics_dict.get('oxygen_saturation'),
            stress_level=metrics_dict.get('stress_level')
        )
        
        self.analyzer.add_metrics(metrics)
        return self.analyzer.analyze_health(metrics)
    
    def get_health_report(self) -> Dict:
        """Generate and return health report"""
        return self.analyzer.generate_report()
    
    def shutdown(self) -> None:
        """Shutdown the KI construct"""
        self.active = False
        print("HEALTH-SIDEMASAS KI Technology Construct Shutdown")


def main():
    """Demonstration of the KI Technology Construct"""
    print("=" * 60)
    print("HEALTH-SIDEMASAS: KI Technology Construct")
    print("Knowledge Intelligence for Health Monitoring")
    print("=" * 60)
    print()
    
    # Initialize the construct
    ki_construct = HealthKIConstruct()
    
    # Example health data
    sample_data = [
        {
            'heart_rate': 75,
            'blood_pressure_systolic': 120,
            'blood_pressure_diastolic': 80,
            'temperature': 36.8,
            'oxygen_saturation': 98.5,
            'stress_level': 'LOW'
        },
        {
            'heart_rate': 105,
            'blood_pressure_systolic': 145,
            'blood_pressure_diastolic': 92,
            'temperature': 37.2,
            'oxygen_saturation': 97.0,
            'stress_level': 'MEDIUM'
        }
    ]
    
    # Process health data
    for i, data in enumerate(sample_data, 1):
        print(f"\n--- Processing Health Record {i} ---")
        analysis = ki_construct.process_health_data(data)
        print(f"Status: {analysis.status}")
        print(f"Risk Level: {analysis.risk_level}")
        print(f"Recommendations:")
        for rec in analysis.recommendations:
            print(f"  • {rec}")
        print(f"Insights:")
        for insight in analysis.insights:
            print(f"  • {insight}")
    
    # Generate comprehensive report
    print("\n" + "=" * 60)
    print("COMPREHENSIVE HEALTH REPORT")
    print("=" * 60)
    report = ki_construct.get_health_report()
    print(json.dumps(report, indent=2))
    
    # Shutdown
    print("\n" + "=" * 60)
    ki_construct.shutdown()


if __name__ == "__main__":
    main()
