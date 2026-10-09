"""
Mach Licht Security Framework
Security als klare, ruhige Linie, die Vertrauen in uns atmet.
"""
from setuptools import setup, find_packages

setup(
    name="mach-licht-security",
    version="0.1.0",
    description="Security as a clear, calm line that breathes trust",
    long_description=open("README.md").read(),
    long_description_content_type="text/markdown",
    author="STarLighTsMoveMenTs",
    packages=find_packages(exclude=["tests*"]),
    python_requires=">=3.7",
    install_requires=[
        "cryptography>=41.0.0",
    ],
    extras_require={
        "dev": [
            "pytest>=7.0.0",
            "pytest-cov>=4.0.0",
        ],
    },
    classifiers=[
        "Development Status :: 3 - Alpha",
        "Intended Audience :: Developers",
        "Topic :: Security",
        "Programming Language :: Python :: 3",
        "Programming Language :: Python :: 3.7",
        "Programming Language :: Python :: 3.8",
        "Programming Language :: Python :: 3.9",
        "Programming Language :: Python :: 3.10",
        "Programming Language :: Python :: 3.11",
    ],
)
