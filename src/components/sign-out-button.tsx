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
        title="Sign out?"
        width={420}
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} disabled={leaving} className="btn-secondary">
              Cancel
            </button>
            <button type="button" onClick={logout} disabled={leaving} className="btn-danger">
              {leaving ? <Spinner /> : <Icon name="logout" size={15} />}
              Sign out
            </button>
          </>
        }
      >
        <p className="m-0 text-sm text-ink-2">You&apos;ll be signed out of DevVault on this device and returned to the login page.</p>
      </Modal>
    </>
  );
}
