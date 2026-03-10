"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function acceptBooking(bookingId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { error: "Sem permissão." };
    }

    const { error } = await supabase
        .from('bookings')
        .update({ status: 'CONFIRMED' })
        .eq('id', bookingId);

    if (error) {
        return { error: error.message };
    }

    revalidatePath("/dashboard/host");
    return { success: true };
}

export async function rejectBooking(bookingId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { error: "Sem permissão." };
    }

    const { error } = await supabase
        .from('bookings')
        .update({ status: 'CANCELLED_BY_HOST' })
        .eq('id', bookingId);

    if (error) {
        return { error: error.message };
    }

    revalidatePath("/dashboard/host");
    return { success: true };
}

export async function createListing(formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { error: "Sem permissão." };
    }

    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const priceRaw = formData.get("price") as string;
    const city = formData.get("city") as string;

    if (!title || !description || !priceRaw || !city) {
        return { error: "Preencha todos os campos." };
    }

    const price = parseFloat(priceRaw);

    const { error } = await supabase
        .from("accommodations")
        .insert({
            host_id: user.id,
            title,
            description,
            base_price_per_night: price,
            address_city: city,
            address_state: "SP", // Hardcoded for MVP as per design
            address_country: "Brasil",
            status: "ACTIVE",
        });

    if (error) {
        return { error: error.message };
    }

    revalidatePath("/dashboard/host");
    return { success: true };
}
