"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function seedMockData() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { error: "User not logged in" };

    // Check if user exists in public.users to fix the early missing trigger
    const { data: profile } = await supabase.from('users').select('id').eq('id', user.id).single();
    if (!profile) {
        const { error: profileError } = await supabase.from('users').insert({
            id: user.id,
            full_name: user.email?.split('@')[0] || "Anfitrião",
            is_host: true
        });
        if (profileError) {
            console.error("Profile creation error:", profileError);
            return { error: profileError.message };
        }
    }

    const accommodations = [
        {
            host_id: user.id,
            title: "Pet Hotel Jardim das Flores",
            description: "Um espaço amplo com quintal fechado e muito amor para seu cãozinho. Segurança total e área verde.",
            base_price_per_night: 85.00,
            accepted_pet_sizes: ['SMALL', 'MEDIUM'],
            address_street: "Rua das Rosas, 123",
            address_city: "São Paulo",
            address_state: "SP",
            address_zip: "01000-000",
            location: `POINT(-46.633308 -23.550520)`,
            primary_photo_url: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?q=80&w=2060&auto=format&fit=crop",
            is_active: true,
        },
        {
            host_id: user.id,
            title: "Casa Segura e Divertida - SP",
            description: "Casa super aconchegante! Sou apaixonado por cães e garanto que ele será tratado como um rei.",
            base_price_per_night: 120.00,
            accepted_pet_sizes: ['SMALL', 'MEDIUM', 'LARGE', 'GIANT'],
            address_street: "Avenida Paulista, 1000",
            address_city: "São Paulo",
            address_state: "SP",
            address_zip: "01310-100",
            location: `POINT(-46.653308 -23.560520)`,
            primary_photo_url: "https://images.unsplash.com/photo-1601758124277-2e113a1a97d9?q=80&w=2070&auto=format&fit=crop",
            is_active: true,
        },
        {
            host_id: user.id,
            title: "Recanto dos Felinos",
            description: "Especialista em gatos. Apartamento 100% telado, enriquecimento ambiental e muito sachê.",
            base_price_per_night: 70.00,
            accepted_pet_sizes: ['SMALL'],
            address_street: "Rua Vergueiro, 500",
            address_city: "São Paulo",
            address_state: "SP",
            address_zip: "04101-000",
            location: `POINT(-46.640308 -23.570520)`,
            primary_photo_url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=2043&auto=format&fit=crop",
            is_active: true,
        }
    ];

    const { error } = await supabase.from('accommodations').insert(accommodations);

    if (error) {
        console.error("Seed error:", error);
        return { error: error.message };
    }

    revalidatePath("/", "layout");
    return { success: true };
}
