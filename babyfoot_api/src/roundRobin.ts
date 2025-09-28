//Function to generate a round robin schedule for a list of team IDs
export function roundRobin(teamIds: number[]): { round: number; pairs: [number, number][] }[] {
    const ids = [...teamIds];
    const n = ids.length;
    const hasBye = n % 2 === 1;
    if (hasBye) ids.push(-1);

    const total = ids.length;
    const rounds = total - 1;
    const arr = [...ids];
    const out: { round: number; pairs: [number, number][] }[] = [];

    // Initial round
    for (let r = 1; r <= rounds; r++) {
        const pairs: [number, number][] = [];
        // Pairs for each team in the round
        for (let i = 0; i < total / 2; i++) {
            const a = arr[i];
            const b = arr[total - 1 - i];
            if (a !== -1 && b !== -1) pairs.push([a, b]);
        }
        out.push({ round: r, pairs });
        // Swap the last two teams in the arrazy
        const fixed = arr[0];
        const rest = arr.slice(1);
        rest.unshift(rest.pop() as number);
        arr.splice(0, arr.length, fixed, ...rest);
    }
    return out;
}