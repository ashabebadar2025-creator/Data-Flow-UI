import { motion } from "framer-motion";

export default function StaticPage({ title, children }: { title: string, children: React.ReactNode }) {
  return (
    <div className="container mx-auto px-4 py-20 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl font-display font-bold mb-8 text-white">{title}</h1>
        <div className="prose prose-invert max-w-none bg-card/30 p-8 rounded-2xl border border-white/5 whitespace-pre-wrap leading-relaxed text-muted-foreground">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
