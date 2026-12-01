import { Brand } from "@/components/brand";

export default function Loading() {
  return <main className="error-shell"><div className="error-card" role="status"><Brand /><p>Loading publishing queue…</p></div></main>;
}
