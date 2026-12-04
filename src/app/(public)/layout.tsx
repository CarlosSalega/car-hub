import "@/styles/public.css";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      data-surface="public"
      className="bg-background text-foreground min-h-dvh tracking-normal"
    >
      {children}
    </div>
  );
}
