"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "./icons";
import { api, Modal, Spinner } from "./ui";

/** "Sign out" nav button that asks for confirmation before ending the session. */
export function SignOutButton({ className, iconSize }: { className: string; iconSize?: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  async function logout() {
    setLeaving(true);
    try {
      await api("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      setLeaving(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        <Icon name="logout" size={iconSize} />
        Sign out
      </button>
      <Modal
        open={open}
        onClose={() => !leaving && setOpen(false)}
        title="Sign out of DevVault?"
        description="You'll be signed out on this device and taken back to the login page."
        icon={<Icon name="logout" size={20} />}
        width={440}
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} disabled={leaving} className="btn-secondary h-10 rounded-[10px] px-4 font-semibold text-ink">
              Cancel
            </button>
            <button type="button" onClick={logout} disabled={leaving} autoFocus className="btn h-10 rounded-[10px] bg-coal px-4 text-white hover:bg-black hover:text-white">
              {leaving ? <Spinner /> : <Icon name="logout" size={15} />}
              {leaving ? "Signing out…" : "Sign out"}
            </button>
          </>
        }
      />
    </>
  );
}
