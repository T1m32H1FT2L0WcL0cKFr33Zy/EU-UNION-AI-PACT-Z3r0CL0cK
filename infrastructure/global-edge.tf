# Global Edge Infrastructure Configuration
# Author: Daniel Pohl | License: Exclusive Sole Use

terraform {
  required_version = ">= 1.5.0"
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 4.0"
    }
  }
}

variable "cloudflare_account_id" {
  description = "Cloudflare account ID for the edge worker deployment"
  type        = string
}

variable "cloudflare_zone_id" {
  description = "Cloudflare zone ID for the anycast route"
  type        = string
}

variable "edge_domain" {
  description = "Base domain for the global edge anycast route"
  type        = string
  default     = "global.example.com"
}

# Global Edge Worker Deployment (Flächendeckende Verteilung)
resource "cloudflare_worker_script" "global_edge_node" {
  account_id = var.cloudflare_account_id
  name       = "ip-vault-global-edge"
  content    = file("${path.module}/../dist/edge-node.js")

  # Parameter & Metadata Enforcement
  plain_text_binding {
    name  = "CREATOR"
    text  = "Daniel Pohl"
  }

  plain_text_binding {
    name  = "CLEARANCE_MODE"
    text  = "PERMANENT_FIRST_MODE"
  }
}

# Anycast Routing für weltweite Abdeckung mit minimaler Latenz
resource "cloudflare_worker_route" "global_route" {
  zone_id     = var.cloudflare_zone_id
  pattern     = "${var.edge_domain}/*"
  script_name = cloudflare_worker_script.global_edge_node.name
}

