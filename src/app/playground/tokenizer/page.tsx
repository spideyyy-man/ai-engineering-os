import { FlaskConical } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function TokenizerPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Tokenizer" description="Explore how different tokenizers process text." />
            <EmptyState icon={FlaskConical} title="Tokenizer Playground" description="Input text and see how BPE, WordPiece, SentencePiece, and other tokenizers break it down. Compare token counts and vocabularies." />
        </div>
    );
}
