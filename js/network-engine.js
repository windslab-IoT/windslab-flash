/**
 * WiNDS-Lab - RPL-Inspired Network Simulation Engine
 *
 * This module implements a simplified but realistic RPL network formation simulation
 * based on MRHOF (Minimum Rank with Hysteresis Object Function).
 *
 * Key concepts:
 * - Rank: Path cost to the root (DAG root is rank 0)
 * - ETX: Expected Transmission Count (link quality metric)
 * - Path Cost: Accumulated rank + link ETX
 * - Parent Selection: Choose eligible parent with lowest path cost
 * - Hysteresis: Prevent rapid parent changes
 */

class NetworkEngine {
    constructor(devices, br) {
        this.devices = devices;
        this.brId = br;
        this.time = 0;
        this.neighbors = new Map(); // node -> [neighbors]
        this.parentChanges = new Map(); // node -> count
        this.dioRounds = 0;
        this.maxRank = 0;
        this.disconnectedNodes = new Set();

        // Configuration
        this.CONFIG = {
            COMMUNICATION_RANGE: 500, // pixels
            DEFAULT_ETX: 128, // 1.0 ETX (minimum)
            HYSTERESIS_PERCENT: 15, // 15% hysteresis margin
            MAX_RANK: 65535,
            RANK_FACTOR: 256,
            DIO_INTERVAL: 1000, // ms
            PARENT_SWITCH_THRESHOLD: 1.15, // Need 15% improvement to switch
        };

        this.init();
    }

    /**
     * Initialize network
     */
    init() {
        this.computeNeighbors();
        this.parentChanges.forEach((_, id) => this.parentChanges.set(id, 0));
        this.devices.forEach(d => this.parentChanges.set(d.id, 0));
    }

    /**
     * Compute neighbor relationships based on distance
     * Uses simplified distance model: Euclidean distance with range limit
     */
    computeNeighbors() {
        this.neighbors.clear();

        this.devices.forEach(device => {
            const deviceNeighbors = [];

            this.devices.forEach(other => {
                if (device.id === other.id) return;

                // Skip disabled devices
                if (this.disconnectedNodes.has(other.id)) return;

                const distance = Math.sqrt(
                    Math.pow(device.x - other.x, 2) +
                    Math.pow(device.y - other.y, 2)
                );

                if (distance <= this.CONFIG.COMMUNICATION_RANGE) {
                    // Estimate link quality (ETX) based on distance
                    // Closer = better link
                    const rssi = -30 - (distance / 10); // Simplified RSSI model
                    const etx = this.estimateETX(distance, rssi);

                    deviceNeighbors.push({
                        id: other.id,
                        device: other,
                        distance,
                        rssi,
                        etx
                    });
                }
            });

            this.neighbors.set(device.id, deviceNeighbors);
        });
    }

    /**
     * Estimate ETX (Expected Transmission Count) based on distance and RSSI
     * ETX = 1 / (PRR * PRR) where PRR is packet reception ratio
     */
    estimateETX(distance, rssi) {
        // Simple model: quality degrades with distance
        let prr = 1.0;

        if (rssi < -80) prr = 0.5;
        else if (rssi < -70) prr = 0.8;
        else if (rssi < -60) prr = 0.95;
        else prr = 1.0;

        // Add some randomness to simulate link variance
        prr = Math.max(0.1, prr + (Math.random() - 0.5) * 0.1);

        // ETX = 1 / (prr * prr)
        const etx = Math.max(this.CONFIG.DEFAULT_ETX, Math.round(this.CONFIG.DEFAULT_ETX / (prr * prr)));
        return etx;
    }

    /**
     * Calculate path cost: parent's rank + link ETX
     */
    calculatePathCost(parent, child) {
        if (parent.rank === 0xFFFF) return 0xFFFF;

        const neighbors = this.neighbors.get(child.id) || [];
        const neighbor = neighbors.find(n => n.id === parent.id);

        if (!neighbor) return 0xFFFF;

        return parent.rank + neighbor.etx;
    }

    /**
     * Select best parent using MRHOF-inspired algorithm
     */
    selectPreferredParent(node) {
        const eligibleParents = this.getEligibleParents(node);

        if (eligibleParents.length === 0) {
            return null;
        }

        // Sort by path cost
        eligibleParents.sort((a, b) => a.pathCost - b.pathCost);

        // Apply hysteresis: only switch if improvement is significant
        if (node.parent) {
            const currentParent = this.devices.get(node.parent);
            const currentCost = this.calculatePathCost(currentParent, node);
            const bestCost = eligibleParents[0].pathCost;

            // Only switch if improvement exceeds threshold
            if (currentCost * this.CONFIG.PARENT_SWITCH_THRESHOLD > bestCost) {
                // Record parent change
                this.recordParentChange(node.id);
                return eligibleParents[0].id;
            }

            return node.parent; // Keep current parent
        }

        return eligibleParents[0].id; // First join - select best
    }

    /**
     * Get eligible parents (nodes with valid rank that are reachable)
     */
    getEligibleParents(node) {
        const neighbors = this.neighbors.get(node.id) || [];
        const eligible = [];

        neighbors.forEach(neighbor => {
            const parent = neighbor.device;

            // Parent must be joined and not self
            if (!parent.joined || parent.id === node.id) {
                return;
            }

            // Parent rank must be valid and not stuck
            if (parent.rank === 0xFFFF) {
                return;
            }

            // Calculate path cost
            const pathCost = this.calculatePathCost(parent, node);

            // Rank must be <= max rank
            if (pathCost > this.CONFIG.MAX_RANK) {
                return;
            }

            eligible.push({
                id: parent.id,
                parent,
                pathCost,
                etx: neighbor.etx,
                rssi: neighbor.rssi
            });
        });

        return eligible;
    }

    /**
     * Propagate rank through network (DIO phase)
     */
    propagateRank() {
        this.dioRounds++;

        const br = this.devices.get(this.brId);
        br.rank = 0;
        br.joined = true;

        // BFS-style rank propagation
        const processed = new Set([this.brId]);
        const toProcess = new Set([this.brId]);

        while (toProcess.size > 0) {
            const nodeId = toProcess.values().next().value;
            toProcess.delete(nodeId);

            const node = this.devices.get(nodeId);
            const neighbors = this.neighbors.get(nodeId) || [];

            neighbors.forEach(neighbor => {
                if (processed.has(neighbor.id)) {
                    return;
                }

                const child = neighbor.device;
                const newRank = node.rank + neighbor.etx;

                if (newRank <= this.CONFIG.MAX_RANK) {
                    // Update child's rank if better
                    if (newRank < child.rank) {
                        child.rank = newRank;
                        this.maxRank = Math.max(this.maxRank, newRank);
                    }

                    // Child becomes eligible for joining
                    toProcess.add(neighbor.id);
                    processed.add(neighbor.id);
                }
            });
        }
    }

    /**
     * Node joins network (DAO phase)
     */
    nodeJoin(nodeId) {
        const node = this.devices.get(nodeId);

        if (node.joined) {
            return false;
        }

        const parent = this.selectPreferredParent(node);

        if (!parent) {
            return false;
        }

        node.parent = parent;
        node.joined = true;
        node.networkStatus = 'joined';

        const parentNode = this.devices.get(parent);
        node.rank = parentNode.rank + (this.neighbors.get(nodeId)?.find(n => n.id === parent)?.etx || this.CONFIG.DEFAULT_ETX);

        this.maxRank = Math.max(this.maxRank, node.rank);

        return true;
    }

    /**
     * Progressive network formation step
     * Simulates one round of network formation
     */
    formationStep() {
        this.time++;

        // Every DIO interval, propagate rank
        if (this.time % this.CONFIG.DIO_INTERVAL === 0) {
            this.propagateRank();
        }

        // Try to join unjoinable nodes
        let newJoins = 0;
        const unjoinedNodes = Array.from(this.devices.values())
            .filter(d => !d.joined && d.id !== this.brId && !this.disconnectedNodes.has(d.id));

        for (const node of unjoinedNodes) {
            if (this.nodeJoin(node.id)) {
                newJoins++;
                // Add randomness to join timing
                if (Math.random() > 0.5) break;
            }
        }

        return newJoins;
    }

    /**
     * Complete network formation (run until stable)
     */
    async formNetwork(callback) {
        const br = this.devices.get(this.brId);
        br.rank = 0;
        br.joined = true;
        br.networkStatus = 'joined';

        let stableRounds = 0;
        const maxStableRounds = 5;

        while (stableRounds < maxStableRounds) {
            const newJoins = this.formationStep();

            if (callback) {
                callback({
                    joined: Array.from(this.devices.values()).filter(d => d.joined).length,
                    maxHops: Math.ceil(this.maxRank / this.CONFIG.RANK_FACTOR),
                    round: this.dioRounds
                });
            }

            if (newJoins === 0) {
                stableRounds++;
            } else {
                stableRounds = 0;
            }

            await new Promise(r => setTimeout(r, 300)); // Simulate timing
        }

        return this.getNetworkMetrics();
    }

    /**
     * Record parent change event
     */
    recordParentChange(nodeId) {
        const count = this.parentChanges.get(nodeId) || 0;
        this.parentChanges.set(nodeId, count + 1);
    }

    /**
     * Get current network metrics
     */
    getNetworkMetrics() {
        const joinedNodes = Array.from(this.devices.values()).filter(d => d.joined);
        const totalChanges = Array.from(this.parentChanges.values()).reduce((a, b) => a + b, 0);

        return {
            joinedCount: joinedNodes.length,
            joinedPercent: (joinedNodes.length / this.devices.size) * 100,
            maxHops: this.maxRank === 0 ? 1 : Math.ceil(this.maxRank / this.CONFIG.RANK_FACTOR),
            avgHops: joinedNodes.length > 0 ?
                (Array.from(joinedNodes).reduce((sum, d) => sum + d.rank, 0) / joinedNodes.length / this.CONFIG.RANK_FACTOR) : 0,
            parentChanges: totalChanges,
            formationRounds: this.dioRounds,
            brChildren: joinedNodes.filter(d => d.parent === this.brId).length,
            disconnected: this.getDisconnectedNodes()
        };
    }

    /**
     * Get list of disconnected nodes
     */
    getDisconnectedNodes() {
        return Array.from(this.devices.values())
            .filter(d => !d.joined && d.id !== this.brId && !this.disconnectedNodes.has(d.id))
            .map(d => d.id);
    }

    /**
     * Disable a node (simulates failure)
     */
    disableNode(nodeId) {
        if (nodeId === this.brId) return;

        this.disconnectedNodes.add(nodeId);
        const node = this.devices.get(nodeId);
        node.joined = false;
        node.networkStatus = 'offline';
        node.rank = 0xFFFF;

        // Children of this node must find new parents
        this.reelectChildren(nodeId);
    }

    /**
     * Re-enable a node
     */
    enableNode(nodeId) {
        if (nodeId === this.brId) return;

        this.disconnectedNodes.delete(nodeId);
        const node = this.devices.get(nodeId);
        node.networkStatus = 'ready';

        // Allow it to rejoin on next formation step
    }

    /**
     * Re-elect parents of dependent nodes
     */
    reelectChildren(parentId) {
        const dependents = Array.from(this.devices.values())
            .filter(d => d.parent === parentId && d.joined);

        dependents.forEach(node => {
            const newParent = this.selectPreferredParent(node);

            if (!newParent) {
                // No alternative parent - go offline
                node.joined = false;
                node.rank = 0xFFFF;
                node.networkStatus = 'offline';
            } else {
                node.parent = newParent;
                this.recordParentChange(node.id);
            }
        });
    }

    /**
     * Get routing path from node to BR
     */
    getRouteToBR(nodeId) {
        const path = [];
        let current = this.devices.get(nodeId);

        while (current.id !== this.brId && current.parent && path.length < 50) {
            path.push(current.id);
            current = this.devices.get(current.parent);
        }

        path.push(this.brId);
        return path;
    }

    /**
     * Validate network integrity (no loops, all reachable)
     */
    validateNetwork() {
        const errors = [];

        this.devices.forEach(node => {
            if (!node.joined || node.id === this.brId) return;

            // Check for loops
            const path = this.getRouteToBR(node.id);
            if (path[path.length - 1] !== this.brId) {
                errors.push(`Node ${node.id} has no route to BR`);
            }

            // Check parent validity
            if (node.parent) {
                const parent = this.devices.get(node.parent);
                if (!parent.joined) {
                    errors.push(`Node ${node.id} parent ${node.parent} not joined`);
                }

                if (parent.rank >= node.rank) {
                    errors.push(`Node ${node.id} rank invalid relative to parent`);
                }
            }
        });

        return errors;
    }

    /**
     * Reset network to initial state
     */
    reset() {
        this.time = 0;
        this.dioRounds = 0;
        this.maxRank = 0;
        this.disconnectedNodes.clear();

        this.devices.forEach(d => {
            d.joined = false;
            d.rank = 0xFFFF;
            d.parent = null;
            d.networkStatus = d.flashStatus === 'flashed' ? 'ready' : 'offline';
        });

        this.parentChanges.forEach((_, id) => this.parentChanges.set(id, 0));
    }
}

// Export for use in HTML
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NetworkEngine;
}
