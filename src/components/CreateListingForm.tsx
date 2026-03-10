"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { createListing } from "@/actions/host";

export default function CreateListingForm() {
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const result = await createListing(formData);

        if (result.error) {
            toast.error("Erro ao criar anúncio", { description: result.error });
            setLoading(false);
        } else {
            toast.success("Anúncio criado com sucesso!");
            // Will revalidate in server action, form should reset or UI updates automatically.
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 text-left mt-4 border-t pt-4">
            <h3 className="font-semibold text-lg text-neutral-900">Novo Anúncio</h3>
            <div className="space-y-2">
                <Label htmlFor="title">Título do Anúncio</Label>
                <Input id="title" name="title" placeholder="Ex: Casa com Quintal Enorme" required />
            </div>

            <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea id="description" name="description" placeholder="Descreva o espaço, tipo de animais aceitos, e a sua experiência..." required />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="price">Diária Base (R$)</Label>
                    <Input id="price" name="price" type="number" min="1" step="0.01" placeholder="Ex: 80.00" required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="city">Cidade</Label>
                    <Input id="city" name="city" placeholder="Ex: São Paulo" required />
                </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Criando..." : "Publicar Anúncio"}
            </Button>
        </form>
    );
}
