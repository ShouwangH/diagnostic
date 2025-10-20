// puzzles/problems/assignment2.ts
/**
 * Shipping Hub — Parcel Routing System
 *
 * You operate a shipping hub that sorts and dispatches parcels to regional centers.
 * Each parcel has a destination region and a weight. Trucks are assigned to regions
 * and can carry parcels up to a maximum total weight. You must route parcels to trucks
 * deterministically while respecting capacity, order, and fairness rules.
 *
 * Rules:
 * 1) Input provides:
 *      - a list of trucks: each has { id, region, capacity }
 *      - a list of parcels: each has { id, region, weight }
 * 2) Parcels are processed in order of input.
 * 3) For each parcel:
 *      - Find the earliest truck assigned to that region that has enough remaining capacity.
 *      - If multiple trucks qualify, pick the one with the smallest ID (string compare).
 *      - If none fit, the parcel is "unassigned".
 * 4) Capacity decreases as parcels are loaded.
 * 5) Invalid entries (negative or zero weights/capacities, missing fields) are ignored.
 * 6) Output must list:
 *      - The parcels assigned to each truck (by ID, in load order)
 *      - A list of unassigned parcel IDs.
 *
 * Input (students must design types):
 *   {
 *     trucks: Array<{ id: string; region: string; capacity: number }>,
 *     parcels: Array<{ id: string; region: string; weight: number }>
 *   }
 *
 * Output (students must design types):
 *   {
 *     assignments: Record<string, string[]>, // truckId → parcelIds
 *     unassigned: string[]
 *   }
 *
 * Edge cases:
 * - No trucks for a parcel’s region → unassigned.
 * - Parcel heavier than any truck’s capacity → unassigned.
 * - Trucks in the same region can both receive parcels until full.
 * - Ignore duplicates or malformed IDs.
 *
 * Example:
 *   Input:
 *     trucks = [
 *       { id:"T1", region:"north", capacity:10 },
 *       { id:"T2", region:"north", capacity:5 },
 *       { id:"T3", region:"south", capacity:8 }
 *     ]
 *     parcels = [
 *       { id:"P1", region:"north", weight:6 },
 *       { id:"P2", region:"south", weight:5 },
 *       { id:"P3", region:"north", weight:4 },
 *       { id:"P4", region:"north", weight:7 }
 *     ]
 *   Output:
 *     assignments: { T1:["P1","P3"], T2:[], T3:["P2"] },
 *     unassigned: ["P4"]
 */
type Truck = { id: string; region: string; capacity: number }
type Parcel = { id: string; region: string; weight: number }

type Assignment = Record<string, string[]>
type Unassigned = string[]

type Output = {
    assignments: Assignment,
    unassigned: Unassigned
}

export function routeParcels(input): Output {
    let truckSpace = structuredClone(input.trucks)
    let parcelAssignment = structuredClone(input.parcels)
    let assignments: Assignment = {}
    let unassigned: Unassigned = []


    for (let parcel of parcelAssignment) {
        if (!parcel || !parcel.id || !parcel.region || parcel.weight <=0) continue

        truckSpace = truckSpace.sort((a,b)=> a.id.localeCompare(b.id))
        for (let truck of truckSpace) {
            console.log(truck.id)
            if(!truck || !truck.id || !truck.region || truck.capacity <= 0) continue

            if (!assignments[truck.id]) assignments[truck.id] = []

            if (parcel.assigned) continue

            if (assignments[truck.id].includes(parcel.id)) continue
            
            if (truck.region == parcel.region) {
                if (parcel.weight <= truck.capacity) {
                    if (!assignments[truck.id]) assignments[truck.id] = []
                    assignments[truck.id].push(parcel.id)
                    truck.capacity -= parcel.weight
                    parcel.assigned = true
                } 
            }

        }
        if (!unassigned.includes(parcel.id) && !(parcel.assigned)){
                    unassigned.push(parcel.id)
        }
    }


    return { assignments: assignments, unassigned: unassigned }

}
