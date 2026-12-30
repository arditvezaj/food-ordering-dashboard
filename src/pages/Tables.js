import React, { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download, Grid2x2, Plus, QrCode } from "lucide-react";

import useForm from "../features/useForm";
import { plural } from "../lib/format";
import { useApi, useSave } from "../lib/hooks";
import { useSession } from "../lib/session";
import {
  Badge,
  Button,
  Confirm,
  Drawer,
  Empty,
  Field,
  Input,
  Loaded,
  PageHeader,
  stagger,
  Switch,
} from "../ui";

/** The app opens this link and starts a dine-in order for the table. */
const tableLink = (id) => `quickbite://table/${id}`;

function TableDrawer({ table, canEdit, onClose }) {
  const canvas = useRef(null);
  const [removing, setRemoving] = useState(false);
  const { values, set, bind } = useForm(
    table ?? { name: "", seats: 4, isActive: true }
  );
  const options = { refresh: ["/tables"], onSuccess: onClose };
  const save = useSave({ ...options, success: "Table saved" });
  const remove = useSave({ ...options, success: "Table removed" });

  const download = () => {
    const link = document.createElement("a");
    link.download = `${table.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-qr.png`;
    link.href = canvas.current.toDataURL("image/png");
    link.click();
  };
  const submit = (event) => {
    event.preventDefault();
    save.mutate({
      path: table ? `/tables/${table.id}` : "/tables",
      method: table ? "PATCH" : "POST",
      body: {
        name: values.name.trim(),
        seats: Number(values.seats),
        isActive: values.isActive,
      },
    });
  };

  return (
    <Drawer
      title={table?.name ?? "New table"}
      onClose={onClose}
      footer={
        canEdit && (
          <>
            {table && (
              <Button
                variant="danger"
                className="mr-auto"
                onClick={() => setRemoving(true)}
              >
                Remove
              </Button>
            )}
            <Button
              variant="primary"
              type="submit"
              form="table-form"
              loading={save.isPending}
            >
              {table ? "Save table" : "Add table"}
            </Button>
          </>
        )
      }
    >
      {table && (
        <div className="mb-8 text-center">
          <div className="mx-auto w-fit animate-pop rounded-2xl border border-line bg-white p-5">
            <QRCodeCanvas
              ref={canvas}
              value={tableLink(table.id)}
              size={640}
              marginSize={2}
              level="M"
              style={{ width: 220, height: 220 }}
            />
          </div>
          <p className="mx-auto mt-4 max-w-xs text-sm text-muted">
            Print this for the table. Guests scan it in the app and their order
            arrives marked {table.name}.
          </p>
          <Button icon={Download} className="mt-4" onClick={download}>
            Download QR code
          </Button>
        </div>
      )}
      {canEdit && (
        <form id="table-form" onSubmit={submit} className="space-y-5">
          <Field label="Name">
            <Input required maxLength={40} {...bind("name")} />
          </Field>
          <Field label="Seats">
            <Input type="number" required min="1" max="50" {...bind("seats")} />
          </Field>
          <Switch
            label="Takes orders"
            checked={values.isActive}
            onChange={(on) => set("isActive", on)}
          />
        </form>
      )}
      {removing && (
        <Confirm
          title={`Remove ${table.name}?`}
          action="Remove table"
          loading={remove.isPending}
          onClose={() => setRemoving(false)}
          onConfirm={() =>
            remove.mutate({ path: `/tables/${table.id}`, method: "DELETE" })
          }
        >
          Its printed QR code stops working. To pause orders for a while, turn
          off "Takes orders" instead.
        </Confirm>
      )}
    </Drawer>
  );
}

export default function Tables() {
  const { isAdmin } = useSession();
  const tables = useApi("/tables");
  const active = useApi("/orders/active", { refetchInterval: 5_000 });
  const [editing, setEditing] = useState(null);

  return (
    <>
      <PageHeader title="Tables">
        {isAdmin && (
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => setEditing({ table: null })}
          >
            Table
          </Button>
        )}
      </PageHeader>
      <Loaded query={tables}>
        {(list) =>
          list.length ? (
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {list.map((table, i) => {
                const orders =
                  active.data?.filter(
                    (o) => o.type === "dine_in" && o.tableName === table.name
                  ).length ?? 0;
                return (
                  <li key={table.id} style={stagger(i)} className="animate-rise">
                    <button
                      type="button"
                      onClick={() => setEditing({ table })}
                      className="card flex w-full flex-col items-start gap-1 p-5 text-left transition-shadow hover:shadow-pop"
                    >
                      <span className="flex w-full items-center justify-between">
                        <span className="font-display text-lg font-bold">
                          {table.name}
                        </span>
                        <QrCode size={18} aria-hidden className="text-muted" />
                      </span>
                      <span className="mb-3 text-sm text-muted">
                        {plural(table.seats, "seat")}
                      </span>
                      {!table.isActive ? (
                        <Badge>Off</Badge>
                      ) : orders ? (
                        <Badge tone="warn">{plural(orders, "open order")}</Badge>
                      ) : (
                        <Badge tone="good">Free</Badge>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty icon={Grid2x2} title="No tables yet">
              Add tables to let guests order by scanning a QR code.
            </Empty>
          )
        }
      </Loaded>
      {editing && (
        <TableDrawer
          table={editing.table}
          canEdit={isAdmin}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
