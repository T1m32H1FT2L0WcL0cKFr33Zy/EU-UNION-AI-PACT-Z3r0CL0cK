"""
Unit tests for HEALTH-SIDEMASAS KI Technology Construct
"""

import unittest
import json
import datetime
from health_ki_construct import (
    HealthMetrics,
    HealthAnalysis,
    KIHealthAnalyzer,
    HealthKIConstruct
)


class TestHealthMetrics(unittest.TestCase):
    """Test HealthMetrics data structure"""
    
    def test_create_health_metrics(self):
        """Test creating health metrics"""
        timestamp = datetime.datetime.now().isoformat()
        metrics = HealthMetrics(
            timestamp=timestamp,
            heart_rate=75,
            blood_pressure_systolic=120,
            blood_pressure_diastolic=80,
            temperature=36.8
        )
        
        self.assertEqual(metrics.heart_rate, 75)
        self.assertEqual(metrics.blood_pressure_systolic, 120)
        self.assertEqual(metrics.blood_pressure_diastolic, 80)
        self.assertEqual(metrics.temperature, 36.8)
    
    def test_metrics_to_dict(self):
        """Test converting metrics to dictionary"""
        timestamp = datetime.datetime.now().isoformat()
        metrics = HealthMetrics(
            timestamp=timestamp,
            heart_rate=80
        )
        
        metrics_dict = metrics.to_dict()
        self.assertIsInstance(metrics_dict, dict)
        self.assertEqual(metrics_dict['heart_rate'], 80)


class TestKIHealthAnalyzer(unittest.TestCase):
    """Test KI Health Analyzer functionality"""
    
    def setUp(self):
        """Set up test analyzer"""
        self.analyzer = KIHealthAnalyzer()
    
    def test_add_metrics(self):
        """Test adding health metrics"""
        timestamp = datetime.datetime.now().isoformat()
        metrics = HealthMetrics(timestamp=timestamp, heart_rate=75)
        
        self.analyzer.add_metrics(metrics)
        self.assertEqual(len(self.analyzer.health_records), 1)
    
    def test_analyze_normal_health(self):
        """Test analysis of normal health metrics"""
        timestamp = datetime.datetime.now().isoformat()
        metrics = HealthMetrics(
            timestamp=timestamp,
            heart_rate=75,
            blood_pressure_systolic=120,
            blood_pressure_diastolic=80,
            temperature=36.8,
            oxygen_saturation=98.0
        )
        
        analysis = self.analyzer.analyze_health(metrics)
        
        self.assertEqual(analysis.status, "HEALTHY")
        self.assertEqual(analysis.risk_level, "LOW")
        self.assertIsInstance(analysis.recommendations, list)
        self.assertIsInstance(analysis.insights, list)
    
    def test_analyze_elevated_heart_rate(self):
        """Test analysis of elevated heart rate"""
        timestamp = datetime.datetime.now().isoformat()
        metrics = HealthMetrics(
            timestamp=timestamp,
            heart_rate=110
        )
        
        analysis = self.analyzer.analyze_health(metrics)
        
        self.assertEqual(analysis.status, "ELEVATED_HEART_RATE")
        self.assertEqual(analysis.risk_level, "MEDIUM")
    
    def test_analyze_hypertension(self):
        """Test analysis of hypertension"""
        timestamp = datetime.datetime.now().isoformat()
        metrics = HealthMetrics(
            timestamp=timestamp,
            blood_pressure_systolic=150,
            blood_pressure_diastolic=95
        )
        
        analysis = self.analyzer.analyze_health(metrics)
        
        self.assertEqual(analysis.status, "HYPERTENSION_DETECTED")
        self.assertEqual(analysis.risk_level, "HIGH")
    
    def test_analyze_fever(self):
        """Test analysis of fever"""
        timestamp = datetime.datetime.now().isoformat()
        metrics = HealthMetrics(
            timestamp=timestamp,
            temperature=38.5
        )
        
        analysis = self.analyzer.analyze_health(metrics)
        
        self.assertEqual(analysis.status, "FEVER_DETECTED")
        self.assertIn("MEDIUM", [analysis.risk_level, "HIGH"])
    
    def test_analyze_low_oxygen(self):
        """Test analysis of low oxygen saturation"""
        timestamp = datetime.datetime.now().isoformat()
        metrics = HealthMetrics(
            timestamp=timestamp,
            oxygen_saturation=92.0
        )
        
        analysis = self.analyzer.analyze_health(metrics)
        
        self.assertEqual(analysis.status, "LOW_OXYGEN")
        self.assertEqual(analysis.risk_level, "HIGH")
    
    def test_generate_report(self):
        """Test report generation"""
        timestamp = datetime.datetime.now().isoformat()
        metrics = HealthMetrics(
            timestamp=timestamp,
            heart_rate=75
        )
        
        self.analyzer.add_metrics(metrics)
        report = self.analyzer.generate_report()
        
        self.assertIsInstance(report, dict)
        self.assertIn('latest_metrics', report)
        self.assertIn('analysis', report)
        self.assertIn('total_records', report)
    
    def test_generate_report_no_data(self):
        """Test report generation with no data"""
        report = self.analyzer.generate_report()
        
        self.assertIn('error', report)


class TestHealthKIConstruct(unittest.TestCase):
    """Test Health KI Construct functionality"""
    
    def setUp(self):
        """Set up test construct"""
        self.construct = HealthKIConstruct()
    
    def test_initialization(self):
        """Test construct initialization"""
        self.assertTrue(self.construct.active)
        self.assertIsInstance(self.construct.analyzer, KIHealthAnalyzer)
    
    def test_process_health_data(self):
        """Test processing health data"""
        data = {
            'heart_rate': 75,
            'blood_pressure_systolic': 120,
            'blood_pressure_diastolic': 80,
            'temperature': 36.8
        }
        
        analysis = self.construct.process_health_data(data)
        
        self.assertIsInstance(analysis, HealthAnalysis)
        self.assertIsNotNone(analysis.status)
        self.assertIsNotNone(analysis.risk_level)
    
    def test_get_health_report(self):
        """Test getting health report"""
        data = {
            'heart_rate': 75
        }
        
        self.construct.process_health_data(data)
        report = self.construct.get_health_report()
        
        self.assertIsInstance(report, dict)
        self.assertIn('latest_metrics', report)
    
    def test_shutdown(self):
        """Test construct shutdown"""
        self.construct.shutdown()
        self.assertFalse(self.construct.active)


if __name__ == '__main__':
    unittest.main()
