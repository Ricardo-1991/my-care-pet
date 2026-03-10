"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function processCheckout(formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { error: "Usuário precisa estar logado para reservar." };
    }

    const accommodationId = formData.get("accommodationId") as string;
    const checkInDate = formData.get("checkIn") as string;
    const checkOutDate = formData.get("checkOut") as string;
    const totalPrice = parseFloat(formData.get("totalPrice") as string);
    const depositAmount = parseFloat(formData.get("depositAmount") as string);

    // Default dates for MVP if not fully implemented in UI
    const defaultCheckIn = new Date();
    defaultCheckIn.setDate(defaultCheckIn.getDate() + 7);

    const defaultCheckOut = new Date(defaultCheckIn);
    defaultCheckOut.setDate(defaultCheckOut.getDate() + 5);

    const bookingData = {
        accommodation_id: accommodationId,
        pet_owner_id: user.id,
        check_in_date: checkInDate || defaultCheckIn.toISOString().split('T')[0],
        check_out_date: checkOutDate || defaultCheckOut.toISOString().split('T')[0],
        status: 'PENDING',
        total_price: totalPrice,
        deposit_amount_paid: depositAmount,
    };

    const { data, error } = await supabase
        .from('bookings')
        .insert(bookingData)
        .select()
        .single();

    if (error) {
        console.error("Booking error:", error);
        return { error: "Erro ao processar reserva: " + error.message };
    }

    revalidatePath("/dashboard/tutor");
    return { success: true };
}
