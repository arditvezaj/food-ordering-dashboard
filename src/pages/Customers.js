import React, { useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { Users } from "lucide-react";

import { count, date, money } from "../lib/format";
import { useApi, useDebounced, useSave } from "../lib/hooks";
import { useSession } from "../lib/session";
import {
  Badge,
  Button,
  Confirm,
  Empty,
  Loaded,
  PageHeader,
  SearchInput,
} from "../ui";

export default function Customers() {
  const { user: me } = useSession();
  const [search, setSearch] = useState("");
  const [change, setChange] = useState(null);
  const term = useDebounced(search);
  const users = useApi(`/users?search=${encodeURIComponent(term)}`, {
    placeholderData: keepPreviousData,
  });
  const save = useSave({
    refresh: ["/users"],
    success: "Account updated",
    onSuccess: () => setChange(null),
  });

  return (
    <>
      <PageHeader title="Customers and staff">
        <SearchInput
          label="Name, email or phone"
          value={search}
          onChange={setSearch}
          className="w-full sm:w-72"
        />
      </PageHeader>
      <Loaded query={users}>
        {(list) =>
          list.length ? (
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[56rem] text-left text-sm">
                <thead className="border-b border-line text-[13px] text-muted">
                  <tr>
                    <th className="px-5 py-3 font-medium">Person</th>
                    <th className="px-5 py-3 font-medium">Access</th>
                    <th className="px-5 py-3 text-right font-medium">Orders</th>
                    <th className="px-5 py-3 text-right font-medium">Spent</th>
                    <th className="px-5 py-3 text-right font-medium">Points</th>
                    <th className="px-5 py-3 font-medium">Last order</th>
                    <th className="px-5 py-3" aria-label="Actions" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {list.map((user) => (
                    <tr key={user.id}>
                      <td className="px-5 py-3">
                        <p className="font-semibold">
                          {user.name}{" "}
                          {user.isBlocked && <Badge tone="bad">Blocked</Badge>}
                        </p>
                        <p className="text-muted">{user.email}</p>
                      </td>
                      <td className="px-5 py-3">
                        <select
                          aria-label={`Access for ${user.name}`}
                          className="field !h-9 w-auto capitalize"
                          value={user.role}
                          disabled={user.id === me.id}
                          onChange={(e) =>
                            setChange({ user, role: e.target.value })
                          }
                        >
                          {["customer", "staff", "admin"].map((role) => (
                            <option key={role}>{role}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums">
                        {count(user.orderCount)}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums">
                        {money(user.totalSpent)}
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums">
                        {count(user.points)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-muted">
                        {user.lastOrderAt ? date(user.lastOrderAt) : "Never"}
                      </td>
                      <td className="px-5 py-3 text-right">
                        {user.id !== me.id && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              setChange({ user, isBlocked: !user.isBlocked })
                            }
                          >
                            {user.isBlocked ? "Unblock" : "Block"}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty icon={Users} title="No one matches">
              Try part of a name, email or phone number.
            </Empty>
          )
        }
      </Loaded>
      {change && (
        <AccessConfirm
          change={change}
          loading={save.isPending}
          onClose={() => setChange(null)}
          onConfirm={({ user, ...body }) =>
            save.mutate({ path: `/users/${user.id}`, method: "PATCH", body })
          }
        />
      )}
    </>
  );
}

const ROLE_NOTE = {
  customer: "They lose access to the dashboard and only use the app.",
  staff:
    "They can handle orders, take counter orders and mark dishes sold out.",
  admin: "They get full access, including revenue, settings and other accounts.",
};

function AccessConfirm({ change, ...props }) {
  const { user, role, isBlocked } = change;
  const [title, action, note] = role
    ? [`Make ${user.name} ${role === "admin" ? "an" : "a"} ${role}${role === "staff" ? " member" : ""}?`, "Change access", ROLE_NOTE[role]]
    : isBlocked
    ? [`Block ${user.name}?`, "Block", "They are signed out and can't sign in again until you unblock them."]
    : [`Unblock ${user.name}?`, "Unblock", "They can sign in and order again."];
  return (
    <Confirm
      {...props}
      title={title}
      action={action}
      onConfirm={() => props.onConfirm(change)}
    >
      {note}
    </Confirm>
  );
}
