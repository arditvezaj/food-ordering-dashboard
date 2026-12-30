import React, { useState } from "react";
import { Star } from "lucide-react";

import { date } from "../lib/format";
import { useApi, useSave } from "../lib/hooks";
import { useSession } from "../lib/session";
import {
  Badge,
  Button,
  cx,
  Empty,
  Loaded,
  PageHeader,
  Segmented,
  stagger,
} from "../ui";

const Stars = ({ rating }) => (
  <span className="flex text-star" role="img" aria-label={`${rating} out of 5`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star
        key={n}
        size={15}
        aria-hidden
        className={n <= rating ? "fill-current" : "opacity-30"}
      />
    ))}
  </span>
);

function ReviewRow({ review, index, canEdit }) {
  const [reply, setReply] = useState(null);
  const save = useSave({
    refresh: ["/reviews", "/menu-items"],
    onSuccess: () => setReply(null),
  });
  const patch = (body) =>
    save.mutate({ path: `/reviews/${review.id}`, method: "PATCH", body });

  return (
    <li
      style={stagger(index)}
      className={cx("animate-rise p-5", review.isHidden && "bg-sunken/50")}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <Stars rating={review.rating} />
        <span className="font-semibold">{review.dish}</span>
        <span className="text-muted">
          {review.author}, {date(review.createdAt)}
        </span>
        {review.isHidden && <Badge>Hidden</Badge>}
      </div>
      {review.comment && <p className="mt-2 max-w-prose">{review.comment}</p>}
      {review.reply && reply === null && (
        <p className="mt-2 max-w-prose rounded-xl bg-sunken px-4 py-3 text-sm">
          <b>Your reply:</b> {review.reply}
        </p>
      )}
      {canEdit &&
        (reply === null ? (
          <div className="-ml-3 mt-2 flex">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setReply(review.reply ?? "")}
            >
              {review.reply ? "Edit reply" : "Reply"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              loading={save.isPending}
              onClick={() => patch({ isHidden: !review.isHidden })}
            >
              {review.isHidden ? "Show" : "Hide"}
            </Button>
          </div>
        ) : (
          <form
            className="mt-3 max-w-prose animate-fade"
            onSubmit={(event) => {
              event.preventDefault();
              patch({ reply });
            }}
          >
            <textarea
              aria-label="Reply"
              rows={2}
              maxLength={500}
              autoFocus
              className="field"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
            />
            <div className="mt-2 flex gap-2">
              <Button
                size="sm"
                variant="primary"
                type="submit"
                loading={save.isPending}
              >
                Post reply
              </Button>
              <Button size="sm" onClick={() => setReply(null)}>
                Cancel
              </Button>
            </div>
          </form>
        ))}
    </li>
  );
}

const FILTERS = [
  { value: "all", label: "All" },
  { value: "low", label: "3 stars or less" },
  { value: "unanswered", label: "No reply yet" },
];

export default function Reviews() {
  const { isAdmin } = useSession();
  const reviews = useApi("/reviews");
  const [filter, setFilter] = useState("all");
  return (
    <>
      <PageHeader title="Reviews">
        <Segmented
          label="Filter reviews"
          options={FILTERS}
          value={filter}
          onChange={setFilter}
        />
      </PageHeader>
      <Loaded query={reviews}>
        {(list) => {
          const visible = list.filter(
            (r) =>
              filter === "all" ||
              (filter === "low" ? r.rating <= 3 : r.comment && !r.reply)
          );
          return visible.length ? (
            <ul key={filter} className="card divide-y divide-line overflow-hidden">
              {visible.map((review, i) => (
                <ReviewRow
                  key={review.id}
                  review={review}
                  index={i}
                  canEdit={isAdmin}
                />
              ))}
            </ul>
          ) : (
            <Empty icon={Star} title="Nothing here">
              Customers can review dishes once their order is complete.
            </Empty>
          );
        }}
      </Loaded>
    </>
  );
}
