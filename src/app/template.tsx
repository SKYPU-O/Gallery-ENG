// ห่อทุกหน้า: เล่นแอนิเมชันค่อย ๆ ปรากฏทุกครั้งที่เปลี่ยนหน้า
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page">{children}</div>;
}
