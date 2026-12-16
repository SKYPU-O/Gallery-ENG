// สายน็อกเอาต์ 4 สี: รอบ 1 = รองชนะเลิศ (คู่ 1, คู่ 2), รอบ 2 = ชิงชนะเลิศ (ช่อง 1) และชิงอันดับ 3 (ช่อง 2)
export function bracketLabel(round: number, slot: number) {
  if (round === 1) return `รอบรองชนะเลิศ คู่ที่ ${slot}`;
  return slot === 1 ? "รอบชิงชนะเลิศ" : "ชิงอันดับ 3";
}

/** เลขแมตช์ที่แสดงในสาย: รองฯ = 1, 2 · ชิงที่ 3 = 3 · ชิงชนะเลิศ = 4 */
export function matchNumber(round: number, slot: number) {
  if (round === 1) return slot;
  return slot === 1 ? 4 : 3;
}

/** ผู้ชนะคู่รองชนะเลิศไปชิงชนะเลิศ ผู้แพ้ไปชิงอันดับ 3 โดยลงช่องฝั่งเดียวกับหมายเลขคู่ */
export const NEXT_FOR_WINNER = { round: 2, slot: 1 };
export const NEXT_FOR_LOSER = { round: 2, slot: 2 };
