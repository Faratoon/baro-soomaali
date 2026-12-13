export const MAX_KIDS = 3;

// children[] cusub; p.child/p.age waa qaabkii hore (hal ilmo)
export const kids = (p) =>
  p?.children?.length ? p.children : p?.child ? [{ id: "c1", name: p.child, age: p.age }] : [];
