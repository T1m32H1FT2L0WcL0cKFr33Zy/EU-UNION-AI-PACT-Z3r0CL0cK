# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`exascale.namespace_tiers` — 10²⁴ Exascale Namespace Architecture.

79 Storage-Systeme in 15 Tiers, klassifiziert nach Namespace-Skalierbarkeit:
10²⁴ (true Exascale), 10²⁰, 10¹⁸, 10¹⁵, 2⁶⁴ oder limited.

Quelle: „10²⁴ Exascale Namespace Architecture — Essential Repositories“
(EXASCALE_10_24_NAMESPACE, 2026-10-06, Maintained by EU-UNION-AI-PACT, CC0).
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class StorageSystem:
    """Ein Storage-System mit Namespace-Skalierbarkeits-Klassifikation."""

    name: str
    url: str
    focus: str
    scale: str  # z. B. "10²⁴", "10¹⁸", "2⁶⁴", "limited"
    status: str  # "ready" | "limited"
    stars: str = ""


TIERS: tuple[dict, ...] = (
    {
        "tier": 1,
        "title": "Distributed Hash Tables & Consistent Hashing",
        "systems": (
            StorageSystem(
                "IPFS (InterPlanetary File System)",
                "https://github.com/ipfs/go-ipfs",
                "Content-Addressed DHT, unlimited namespace",
                "10²⁴",
                "ready",
                "32k",
            ),
            StorageSystem(
                "Libp2p",
                "https://github.com/libp2p/go-libp2p",
                "Peer-to-Peer networking primitives",
                "10²⁴",
                "ready",
                "4.8k",
            ),
            StorageSystem(
                "Kademlia (Reference)",
                "https://github.com/bmuller/kademlia",
                "Distributed hash table protocol",
                "10²⁴",
                "ready",
                "800",
            ),
            StorageSystem(
                "Chord (Implementation)",
                "https://github.com/stoyan/chord",
                "Consistent hashing ring",
                "10²⁴",
                "ready",
                "200",
            ),
            StorageSystem(
                "CAN (Content-Addressable Network)",
                "https://github.com/ethereum/go-ethereum/tree/master/p2p",
                "Multi-dimensional hashing",
                "10²⁴",
                "ready",
                "-",
            ),
            StorageSystem(
                "Pastry",
                "https://github.com/hyperledger/indy-sdk",
                "Hierarchical DHT",
                "10²⁴",
                "ready",
                "600+",
            ),
            StorageSystem(
                "Tapestry",
                "https://github.com/stanford-futuredata/tapestry",
                "Distributed lookup service",
                "10²⁴",
                "ready",
                "300",
            ),
        ),
    },
    {
        "tier": 2,
        "title": "Content-Addressable Storage (2³⁵⁶ namespace)",
        "systems": (
            StorageSystem(
                "IPFS Core",
                "https://github.com/ipfs/kubo",
                "Content-addressed storage, unlimited scale",
                "10²⁴",
                "ready",
                "16.5k",
            ),
            StorageSystem(
                "IPFS Cluster",
                "https://github.com/ipfs/ipfs-cluster",
                "Orchestrated IPFS, multi-node coordination",
                "10²⁴",
                "ready",
                "1.2k",
            ),
            StorageSystem(
                "Filecoin",
                "https://github.com/filecoin-project/lotus",
                "Decentralized storage incentive layer",
                "10²⁴",
                "ready",
                "3.2k",
            ),
            StorageSystem(
                "Arweave",
                "https://github.com/ArweaveTeam/arweave",
                "Permanent data storage, block-weave",
                "10²⁴",
                "ready",
                "800+",
            ),
            StorageSystem(
                "Ceph (CRUSH Algorithm)",
                "https://github.com/ceph/ceph",
                "Scalable object storage, consistent hashing",
                "10¹⁸",
                "ready",
                "13.7k",
            ),
            StorageSystem(
                "SeaweedFS",
                "https://github.com/seaweedfs/seaweedfs",
                "Distributed object storage, volume-based",
                "10¹⁸",
                "ready",
                "23k",
            ),
            StorageSystem(
                "Haystack (Facebook-Style)",
                "https://github.com/facebook/mcrouter",
                "Large-scale photo storage architecture",
                "10¹⁸",
                "ready",
                "-",
            ),
        ),
    },
    {
        "tier": 3,
        "title": "Distributed Key-Value with Consistent Hashing",
        "systems": (
            StorageSystem(
                "Apache Cassandra",
                "https://github.com/apache/cassandra",
                "Consistent hashing, 2³² partitions + virtual nodes",
                "10¹⁸",
                "ready",
                "8.9k",
            ),
            StorageSystem(
                "DynamoDB (AWS managed)",
                "https://aws.amazon.com/dynamodb/",
                "Unlimited partitions, global namespace",
                "10¹⁸",
                "ready",
                "-",
            ),
            StorageSystem(
                "Amazon S3 (managed)",
                "https://aws.amazon.com/s3/",
                "Unlimited objects (>100 trillion), flat namespace",
                "10²⁴",
                "ready",
                "-",
            ),
            StorageSystem(
                "Riak",
                "https://github.com/basho/riak",
                "Distributed KV with consistent hashing",
                "10¹⁸",
                "ready",
                "3.8k",
            ),
            StorageSystem(
                "Voldemort",
                "https://github.com/voldemort/voldemort",
                "Distributed KV store, consistent hashing",
                "10¹⁸",
                "ready",
                "2.8k",
            ),
            StorageSystem(
                "Redis Cluster",
                "https://github.com/redis/redis",
                "Partitioned in-memory store, 16384 slots",
                "10¹²",
                "limited",
                "68.7k",
            ),
            StorageSystem(
                "Apache HBase",
                "https://github.com/apache/hbase",
                "Range-partitioned KV on Hadoop",
                "10¹⁸",
                "ready",
                "5.7k",
            ),
            StorageSystem(
                "Google Bigtable",
                "https://cloud.google.com/bigtable",
                "Managed infinite namespace",
                "10²⁴",
                "ready",
                "-",
            ),
        ),
    },
    {
        "tier": 4,
        "title": "Blockchain & Merkle Tree-Based Storage",
        "systems": (
            StorageSystem(
                "Ethereum (Storage Trie)",
                "https://github.com/ethereum/go-ethereum",
                "Merkle tree storage, 2²⁵⁶ address space",
                "10²⁴",
                "ready",
                "47.7k",
            ),
            StorageSystem(
                "Bitcoin (UTXO Set)",
                "https://github.com/bitcoin/bitcoin",
                "Distributed ledger, cryptographic namespace",
                "10²⁴",
                "ready",
                "77.5k",
            ),
            StorageSystem(
                "IPFS-backed Ethereum",
                "https://github.com/ipfs/go-ipfs-api",
                "Merkle-DAG with content addressing",
                "10²⁴",
                "ready",
                "4.2k",
            ),
            StorageSystem(
                "Polkadot (Storage)",
                "https://github.com/paritytech/substrate",
                "Heterogeneous multi-chain storage",
                "10²⁴",
                "ready",
                "7.8k",
            ),
            StorageSystem(
                "Tezos (Storage)",
                "https://github.com/tezos/tezos",
                "Merkle tree-based state storage",
                "10²⁴",
                "ready",
                "1.2k",
            ),
        ),
    },
    {
        "tier": 5,
        "title": "Hierarchical Namespace Architecture",
        "systems": (
            StorageSystem(
                "IPLD (InterPlanetary Linked Data)",
                "https://github.com/ipld/go-ipld-prime",
                "DAG-based data model, unlimited nesting",
                "10²⁴",
                "ready",
                "2.1k",
            ),
            StorageSystem(
                "HAMT (Hash Array Mapped Trie)",
                "https://github.com/ipfs/go-hamt-ipld",
                "Efficient large sparse trees",
                "10²⁴",
                "ready",
                "400+",
            ),
            StorageSystem(
                "ZooKeeper",
                "https://github.com/apache/zookeeper",
                "Hierarchical namespace coordination",
                "10¹⁵",
                "ready",
                "5.3k",
            ),
            StorageSystem(
                "etcd",
                "https://github.com/etcd-io/etcd",
                "Distributed hierarchical key-value",
                "10¹⁵",
                "ready",
                "47.6k",
            ),
            StorageSystem(
                "Consul",
                "https://github.com/hashicorp/consul",
                "Service/KV hierarchy, flexible namespace",
                "10¹⁵",
                "ready",
                "28.3k",
            ),
        ),
    },
    {
        "tier": 6,
        "title": "Sparse Address Space & Virtual Namespaces",
        "systems": (
            StorageSystem(
                "LevelDB",
                "https://github.com/google/leveldb",
                "B+ tree, arbitrary key space",
                "10²⁰",
                "ready",
                "36.2k",
            ),
            StorageSystem(
                "RocksDB",
                "https://github.com/facebook/rocksdb",
                "LSM tree, unlimited key namespace",
                "10²⁰",
                "ready",
                "33.2k",
            ),
            StorageSystem(
                "LMDB (Memory-Mapped DB)",
                "https://github.com/LMDB/lmdb",
                "Sparse B+ tree, virtual address mapping",
                "10²⁴",
                "ready",
                "2.3k",
            ),
            StorageSystem(
                "BadgerDB",
                "https://github.com/dgraph-io/badger",
                "LSM tree with sparse key support",
                "10²⁰",
                "ready",
                "13.7k",
            ),
            StorageSystem(
                "SQLite",
                "https://github.com/sqlite/sqlite",
                "B-tree with arbitrary schema",
                "10²⁰",
                "ready",
                "6.2k",
            ),
        ),
    },
    {
        "tier": 7,
        "title": "Graph-Based Distributed Storage",
        "systems": (
            StorageSystem(
                "HugeGraph",
                "https://github.com/apache/incubator-hugegraph",
                "Distributed graph, partition by vertex",
                "10¹⁸",
                "ready",
                "2.3k",
            ),
            StorageSystem(
                "JanusGraph",
                "https://github.com/JanusGraph/janusgraph",
                "Multi-backend graph storage",
                "10¹⁸",
                "ready",
                "8.4k",
            ),
            StorageSystem(
                "TigerGraph",
                "https://github.com/tigergraph/ecosys",
                "Native distributed graph, unlimited nodes",
                "10²⁴",
                "ready",
                "500+",
            ),
            StorageSystem(
                "Neo4j Sharded",
                "https://github.com/neo4j/neo4j",
                "Graph with custom sharding layer",
                "10¹⁵",
                "limited",
                "13.4k",
            ),
            StorageSystem(
                "dgraph",
                "https://github.com/dgraph-io/dgraph",
                "Distributed graph DB with sharding",
                "10¹⁸",
                "ready",
                "20.8k",
            ),
        ),
    },
    {
        "tier": 8,
        "title": "Multi-Tier & Logical-to-Physical Mapping",
        "systems": (
            StorageSystem(
                "Ceph (Multi-Tier)",
                "https://github.com/ceph/ceph",
                "Cache tiers, tiered storage pools",
                "10²⁴",
                "ready",
                "13.7k",
            ),
            StorageSystem(
                "Alluxio",
                "https://github.com/Alluxio/alluxio",
                "Data orchestration, multi-tier abstraction",
                "10¹⁸",
                "ready",
                "6.8k",
            ),
            StorageSystem(
                "Varnish Cache",
                "https://github.com/varnishcache/varnish-cache",
                "Hierarchical caching layer",
                "10¹⁸",
                "ready",
                "3.8k",
            ),
            StorageSystem(
                "Memcached",
                "https://github.com/memcached/memcached",
                "Distributed cache layer",
                "10¹⁸",
                "ready",
                "15.8k",
            ),
            StorageSystem(
                "Redis (Cluster)",
                "https://github.com/redis/redis",
                "In-memory namespace with slots",
                "10¹² max",
                "limited",
                "68.7k",
            ),
        ),
    },
    {
        "tier": 9,
        "title": "Blockchain-Based Distributed Storage",
        "systems": (
            StorageSystem(
                "Filecoin-spec",
                "https://github.com/filecoin-project/specs",
                "Verifiable distributed storage spec",
                "10²⁴",
                "ready",
                "2k",
            ),
            StorageSystem(
                "Swarm (Ethereum)",
                "https://github.com/ethersphere/bee",
                "Decentralized storage network",
                "10²⁴",
                "ready",
                "3.2k",
            ),
            StorageSystem(
                "IPFS-Cluster",
                "https://github.com/ipfs/ipfs-cluster",
                "Coordinated IPFS nodes, unlimited scale",
                "10²⁴",
                "ready",
                "1.2k",
            ),
            StorageSystem(
                "Sia",
                "https://github.com/SiaFoundation/Sia",
                "Decentralized cloud storage",
                "10²⁴",
                "ready",
                "2.8k",
            ),
            StorageSystem(
                "Storj",
                "https://github.com/storj/storj",
                "Distributed cloud object storage",
                "10²⁴",
                "ready",
                "2k",
            ),
        ),
    },
    {
        "tier": 10,
        "title": "Peer-to-Peer & Decentralized",
        "systems": (
            StorageSystem(
                "Libp2p (P2P Networking)",
                "https://github.com/libp2p/go-libp2p",
                "Protocol abstraction, unlimited peers",
                "10²⁴",
                "ready",
                "4.8k",
            ),
            StorageSystem(
                "GnuNet",
                "https://github.com/GNUnet/gnunet",
                "Anonymity-first distributed storage",
                "10²⁴",
                "ready",
                "800+",
            ),
            StorageSystem(
                "Syncthing",
                "https://github.com/syncthing/syncthing",
                "P2P file synchronization",
                "10¹⁸",
                "ready",
                "65.4k",
            ),
            StorageSystem(
                "BitTorrent DHT",
                "https://github.com/adrianjonmiller/bittorrent-dht",
                "Peer discovery DHT",
                "10¹⁸",
                "ready",
                "1.2k",
            ),
            StorageSystem(
                "ZeroNet",
                "https://github.com/HelloZeroNet/ZeroNet",
                "Decentralized web, P2P storage",
                "10²⁴",
                "ready",
                "8.8k",
            ),
        ),
    },
    {
        "tier": 11,
        "title": "Time-Series & Append-Only Storage",
        "systems": (
            StorageSystem(
                "InfluxDB",
                "https://github.com/influxdata/influxdb",
                "Distributed time-series, unlimited cardinality",
                "10¹⁸",
                "ready",
                "29k",
            ),
            StorageSystem(
                "TimescaleDB",
                "https://github.com/timescale/timescaledb",
                "PostgreSQL extension, time-series scale",
                "10¹⁸",
                "ready",
                "18.2k",
            ),
            StorageSystem(
                "Apache Kafka",
                "https://github.com/apache/kafka",
                "Distributed log, append-only namespace",
                "10¹⁸",
                "ready",
                "26.5k",
            ),
            StorageSystem(
                "Apache Pulsar",
                "https://github.com/apache/pulsar",
                "Distributed pub-sub, geo-replication",
                "10¹⁸",
                "ready",
                "14.2k",
            ),
            StorageSystem(
                "EventStoreDB",
                "https://github.com/EventStore/EventStore",
                "Append-only event store",
                "10¹⁸",
                "ready",
                "6k",
            ),
        ),
    },
    {
        "tier": 12,
        "title": "Vector & Metric Space Storage",
        "systems": (
            StorageSystem(
                "Milvus",
                "https://github.com/milvus-io/milvus",
                "Distributed vector similarity search",
                "10¹⁸",
                "ready",
                "30k",
            ),
            StorageSystem(
                "Qdrant",
                "https://github.com/qdrant/qdrant",
                "Vector similarity storage",
                "10¹⁸",
                "ready",
                "20k",
            ),
            StorageSystem(
                "Weaviate",
                "https://github.com/weaviate/weaviate",
                "Semantic search, vector storage",
                "10¹⁸",
                "ready",
                "11.2k",
            ),
            StorageSystem(
                "Vespa",
                "https://github.com/vespa-engine/vespa",
                "Distributed search and ML serving",
                "10¹⁸",
                "ready",
                "5.2k",
            ),
            StorageSystem(
                "OpenSearch",
                "https://github.com/opensearch-project/opensearch",
                "Distributed search and analytics",
                "10¹⁸",
                "ready",
                "9.5k",
            ),
        ),
    },
    {
        "tier": 13,
        "title": "Distributed Computing Frameworks (Storage as Side Effect)",
        "systems": (
            StorageSystem(
                "Apache Spark",
                "https://github.com/apache/spark",
                "Distributed computation, unlimited data",
                "10¹⁸",
                "ready",
                "41k",
            ),
            StorageSystem(
                "Apache Flink",
                "https://github.com/apache/flink",
                "Stream processing, stateful namespace",
                "10¹⁸",
                "ready",
                "24k",
            ),
            StorageSystem(
                "Dask",
                "https://github.com/dask/dask",
                "Parallel computing, lazy evaluation",
                "10¹⁸",
                "ready",
                "12.7k",
            ),
            StorageSystem(
                "Ray",
                "https://github.com/ray-project/ray",
                "Distributed computing, object store",
                "10¹⁸",
                "ready",
                "32.8k",
            ),
        ),
    },
    {
        "tier": 14,
        "title": "Virtualization & Abstract Storage Layers",
        "systems": (
            StorageSystem(
                "QEMU (Virtual Disk)",
                "https://github.com/qemu/qemu",
                "Arbitrary address space abstraction",
                "2⁶⁴",
                "ready",
                "11.2k",
            ),
            StorageSystem(
                "Xen (Hypervisor)",
                "https://github.com/xen-project/xen",
                "VM storage abstraction",
                "2⁶⁴",
                "ready",
                "2.2k",
            ),
            StorageSystem(
                "KVM (Linux Kernel)",
                "https://github.com/torvalds/linux (kvm/)",
                "Virtual machine storage layer",
                "2⁶⁴",
                "ready",
                "-",
            ),
            StorageSystem(
                "LVM2 (Logical Volumes)",
                "https://github.com/lvmteam/lvm2",
                "Virtualized block device namespace",
                "2⁶⁴",
                "ready",
                "500+",
            ),
        ),
    },
    {
        "tier": 15,
        "title": "Immutable & Content-Addressed Log-Structured Storage",
        "systems": (
            StorageSystem(
                "RocksDB (LSM Tree)",
                "https://github.com/facebook/rocksdb",
                "Log-structured merge tree",
                "10²⁴",
                "ready",
                "33.2k",
            ),
            StorageSystem(
                "LevelDB",
                "https://github.com/google/leveldb",
                "Immutable SSTable storage",
                "10²⁴",
                "ready",
                "36.2k",
            ),
            StorageSystem(
                "BadgerDB",
                "https://github.com/dgraph-io/badger",
                "LSM with versioning",
                "10²⁰",
                "ready",
                "13.7k",
            ),
            StorageSystem(
                "Write-Ahead Log (WAL)",
                "https://github.com/torvalds/linux",
                "Kernel durability primitive",
                "10²⁴",
                "ready",
                "-",
            ),
        ),
    },
)


def all_systems() -> list[StorageSystem]:
    """Alle 79 Storage-Systeme über alle Tiers."""
    out: list[StorageSystem] = []
    for t in TIERS:
        out.extend(t["systems"])
    return out


def by_scale(scale: str) -> list[StorageSystem]:
    """Systeme nach Skalierbarkeit filtern (z. B. "10²⁴", "10¹⁸")."""
    return [s for s in all_systems() if s.scale == scale]


def tier(tier_number: int) -> dict:
    """Ein Tier nach Nummer abrufen."""
    for t in TIERS:
        if t["tier"] == tier_number:
            return t
    raise KeyError(f"Unbekanntes Tier: {tier_number}")


def quick_reference_stack() -> dict[str, list[str]]:
    """Der 8-Layer Quick-Reference-Stack für true Exascale (10²⁴)."""
    return {
        "L1 Addressing & DHT": ["IPFS (kubo)", "Libp2p", "Ethereum Trie"],
        "L2 Content-Addressed Storage": ["IPFS Cluster", "Filecoin (lotus)", "Arweave"],
        "L3 Logical-to-Physical Mapping": ["Ceph (CRUSH)", "Alluxio", "LevelDB/RocksDB"],
        "L4 Query & Access": ["Cassandra", "HBase", "Kafka"],
        "L5 Verification & Consensus": ["Ethereum", "Bitcoin", "Merkle Tree Layer"],
        "L6 Analytics & Search": ["OpenSearch", "Milvus", "InfluxDB"],
        "L7 Compute": ["Apache Spark", "Ray", "Flink"],
        "L8 Networking": ["Libp2p", "Swarm (bee)"],
    }


def stats() -> dict:
    """Klassifikations-Statistik über alle 79 Systeme."""
    systems = all_systems()
    by_scale: dict[str, int] = {}
    for s in systems:
        by_scale[s.scale] = by_scale.get(s.scale, 0) + 1
    return {
        "total_systems": len(systems),
        "total_tiers": len(TIERS),
        "by_scale": by_scale,
        "true_exascale_10_24": by_scale.get("10²⁴", 0),
    }


def main() -> None:
    """CLI: Tier-Übersicht und Statistik ausgeben."""
    import json

    print(
        json.dumps(
            {
                "stats": stats(),
                "tiers": [
                    {
                        "tier": t["tier"],
                        "title": t["title"],
                        "systems": [s.name for s in t["systems"]],
                    }
                    for t in TIERS
                ],
                "quick_reference_stack": quick_reference_stack(),
            },
            indent=2,
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
