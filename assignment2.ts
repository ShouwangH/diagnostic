// puzzles/problems/assignment2.ts
/**
 * Library Book Circulation — Borrow / Return System
 *
 * You run a small town library. You must process a sequence of user actions that
 * borrow and return books, ensuring valid circulation rules and tracking which
 * patrons currently hold which books.
 *
 * Rules:
 * 1) Input provides:
 *      - a catalog of books (title → totalCopies)
 *      - a list of actions in chronological order.
 * 2) Each action is one of:
 *      ["borrow", userId, title]
 *      ["return", userId, title]
 * 3) Borrow rules:
 *      - A user can only borrow a book if at least one copy is available.
 *      - A user cannot borrow the same book twice without returning it.
 * 4) Return rules:
 *      - A return is valid only if that user currently holds the book.
 *      - Returned copies increase availability.
 * 5) Invalid actions (empty strings, negative counts, malformed entries) are ignored.
 * 6) At the end, report:
 *      - Which books each user still holds
 *      - How many copies of each book remain available
 *
 * Input (students must design types):
 *   {
 *     catalog: Record<string, number>,
 *     actions: Array<["borrow"|"return", string, string]>
 *   }
 *
 * Output (students must design types):
 *   {
 *     holdings: Record<string, string[]>, // userId → titles still borrowed
 *     availability: Record<string, number> // title → copies remaining
 *   }
 *
 * Edge cases:
 * - Return of a book never borrowed: ignored.
 * - Borrow of non-existent book: ignored.
 * - Book availability cannot go below 0 or above original total.
 * - Users with no books should not appear in holdings.
 *
 * Example:
 *   Input:
 *     {
 *       catalog: { "Dune": 2, "1984": 1 },
 *       actions: [
 *         ["borrow","alice","Dune"],
 *         ["borrow","bob","Dune"],
 *         ["borrow","bob","1984"],
 *         ["borrow","charlie","1984"], // ignored (no copies)
 *         ["return","bob","Dune"],
 *         ["borrow","charlie","Dune"]
 *       ]
 *     }
 *   Output:
 *     {
 *       holdings: { alice:["Dune"], bob:["1984"], charlie:["Dune"] },
 *       availability: { "Dune":0, "1984":0 }
 *     }
 */

type Catalog = Record<string, number>
type Action = ["borrow"|"return", string, string]

type Holdings = Record<string,string[]>
type Availability = Record<string, number>
type Output = {
    holdings:Holdings,
    availability:Availability
}

export function processLibraryCirculation(input) {
    let userActions = input.actions
    let currentCatalog = structuredClone(input.catalog)
    let currentHoldings = {}
    let result = {
        holdings:currentHoldings,
        availability:currentCatalog
    }

    for (let action of userActions) {

        if (action[0] == 'borrow') result = borrowBook(action, result.availability, result.holdings)
        if (action[0] == 'return') result = returnBook(action, result.availability, result.holdings)
    }

    return result
}

function borrowBook (act:Action, cat:Catalog, hold:Holdings):Output {
    if (!(act[2] in cat)) return {holdings:hold,availability:cat}
    if (cat[act[2]]<=0) return {holdings:hold,availability:cat}
    
    cat[act[2]] -= 1
    if (!hold?.[act[1]]) {
        hold[act[1]] = []
    }
    if (hold[act[1]].find(e=> e == act[2])) return {holdings:hold,availability:cat}
    hold[act[1]].push(act[2])

    return {holdings:hold, availability:cat}

}

function returnBook (act:Action, cat:Catalog, hold:Holdings):Output {
    if (!hold[act[1]]) return {holdings:hold,availability:cat}
    if (!hold[act[1]].includes(act[2])) return {holdings:hold,availability:cat}
    if (hold[act[1]].find(e => e == act[2])) {

    hold[act[1]] = hold[act[1]].filter(book => book != act[2])
    if (hold[act[1]].length <= 0) delete hold[act[1]]


    cat[act[2]] +=1
    }

    return {holdings:hold, availability:cat}

}