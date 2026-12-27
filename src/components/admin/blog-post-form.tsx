"use client";

import { useActionState, useState } from "react";
import { keepValues } from "@/lib/keep-values";
import { Input, Textarea, Label, FieldError, FormAlert } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Button } from "@/components/ui/button";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { slugify } from "@/lib/utils";
import type { AuthFormState } from "@/actions/auth";

type BlogPostData = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  author: string;
  category: string;
  publishedAt: Date;
};

export function BlogPostForm({
  action,
  post,
}: {
  action: (state: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  post?: BlogPostData;
}) {
  const [state, formAction] = useActionState(action, undefined);
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!post);

  return (
    <form action={formAction} onReset={keepValues} className="space-y-5">
      <FormAlert message={state?.message} tone={state?.errors ? "error" : "success"} />

      <div className="grid gap-4 rounded-xl border border-ink-100 bg-white p-5 sm:grid-cols-2">
        <div>
          <Label>Título</Label>
          <Input
            name="title"
            defaultValue={post?.title}
            required
            onChange={(e) => {
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
          />
          <FieldError messages={state?.errors?.title} />
        </div>
        <div>
          <Label>Endereço da página</Label>
          <Input
            name="slug"
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setSlugTouched(true);
            }}
            required
          />
          <FieldError messages={state?.errors?.slug} />
        </div>
        <div>
          <Label>Autor</Label>
          <Input name="author" defaultValue={post?.author} required />
          <FieldError messages={state?.errors?.author} />
        </div>
        <div>
          <Label>Tema</Label>
          <Input name="category" defaultValue={post?.category} maxLength={40} list="temas" placeholder="Ex.: Empresa, Manutenção, Novidades" />
          <datalist id="temas">
            {["Empresa", "Manutenção", "Novidades", "Máquinas", "Peças"].map((t) => <option key={t} value={t} />)}
          </datalist>
          <FieldError messages={state?.errors?.category} />
        </div>
        <div>
          <Label>Data</Label>
          <Input name="publishedAt" type="date" required defaultValue={(post?.publishedAt ?? new Date()).toISOString().slice(0, 10)} />
          <p className="mt-1 text-xs text-ink-400">Com uma data futura, a notícia só aparece nesse dia.</p>
          <FieldError messages={state?.errors?.publishedAt} />
        </div>
        <div>
          <Label>Fotografia principal</Label>
          <ImageUploadField name="coverImageUrl" folder="blog" defaultValue={post?.coverImageUrl} required />
          <FieldError messages={state?.errors?.coverImageUrl} />
        </div>
        <div className="sm:col-span-2">
          <Label>Entrada (uma ou duas frases por baixo do título)</Label>
          <Textarea name="excerpt" defaultValue={post?.excerpt} required className="min-h-20" />
          <FieldError messages={state?.errors?.excerpt} />
        </div>
        <div className="sm:col-span-2">
          <Label>Texto da notícia</Label>
          <Textarea name="content" defaultValue={post?.content} required className="min-h-64" />
          <p className="mt-1 text-xs text-ink-400">Linha em branco entre parágrafos. Comece uma linha com “## ” para um subtítulo e com “- ” para uma lista.</p>
          <FieldError messages={state?.errors?.content} />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <SubmitButton>{post ? "Guardar Alterações" : "Publicar Notícia"}</SubmitButton>
        <Button href="/admin/blog" variant="outline">
          Cancelar
        </Button>
      </div>
    </form>
  );
}
