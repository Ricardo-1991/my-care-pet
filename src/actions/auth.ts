"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export async function login(formData: FormData) {
    const supabase = await createClient();

    const data = {
        email: formData.get("email") as string,
        password: formData.get("password") as string,
    };

    const role = formData.get("role") as string;

    const { error } = await supabase.auth.signInWithPassword(data);

    if (error) {
        // Redirecting back with error param (In a real app, returning state is better, but this handles simple redirect)
        redirect(`/login?error=${encodeURIComponent(error.message)}`);
    }

    // Handle redirect based on chosen role for the MVP
    revalidatePath("/", "layout");
    if (role === 'host') {
        redirect("/dashboard/host");
    } else {
        redirect("/dashboard/tutor");
    }
}

export async function signup(formData: FormData) {
    const supabase = await createClient();

    // Basic mock signup for MVP (since we are using the same form)
    const data = {
        email: formData.get("email") as string,
        password: formData.get("password") as string,
        options: {
            data: {
                is_host: formData.get("role") === 'host'
            }
        }
    };

    const { data: authData, error } = await supabase.auth.signUp(data);

    if (error) {
        redirect(`/login?error=${encodeURIComponent(error.message)}`);
    }

    if (authData.user) {
        // Create the public user profile since we don't have a trigger
        const { error: profileError } = await supabase
            .from('users')
            .insert({
                id: authData.user.id,
                full_name: data.email.split('@')[0],
                is_host: data.options.data.is_host
            });

        if (profileError) {
            console.error("Profile error:", profileError);
        }
    }

    revalidatePath("/", "layout");
    // Simple post-registration redirect
    if (data.options?.data?.is_host) {
        redirect("/dashboard/host");
    } else {
        redirect("/dashboard/tutor");
    }
}

export async function logout() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    revalidatePath("/", "layout");
    redirect("/");
}
