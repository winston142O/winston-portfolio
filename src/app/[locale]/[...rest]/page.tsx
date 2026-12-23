import { notFound } from "next/navigation";

// Any unknown path under a locale lands on that locale's not-found poster
export default function CatchAll() {
  notFound();
}
