import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import Transition from "../components/Transition";
import PageHeader from "../components/PageHeader";
import AddressForm from "../components/AddressForm";
import DetailList from "../components/DetailList";
import EditButton from "../components/EditButton";
import Spinner from "../components/Spinner";
import Reveal from "../components/motion/Reveal";

import { logout as logoutAction, setUserInfo } from "../redux/slices/authSlice";
import { apiSlice } from "../redux/queries/apiSlice";
import {
  useGetAddressQuery,
  useLogoutMutation,
  useUpdateUserMutation,
} from "../redux/queries/userApi";
import { useGetMyOrdersQuery } from "../redux/queries/orderApi";
import { formatKD, toNumber } from "../utils/product";

const TABS = [
  { key: "orders", label: "Orders" },
  { key: "details", label: "Details" },
  { key: "address", label: "Address" },
];

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

function OrdersTab() {
  const { data: orders, isLoading } = useGetMyOrdersQuery();
  const list = Array.isArray(orders) ? orders : [];

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 py-10 text-sm text-ink-muted">
        <Spinner className="h-4 w-4" /> Loading your orders…
      </div>
    );
  }

  if (list.length === 0) {
    return (
      <div className="py-16">
        <p className="font-serif text-3xl italic">No orders yet.</p>
        <p className="mt-4 max-w-sm text-sm text-ink-muted">
          When you place your first order it will appear here, with its progress and receipt.
        </p>
        <Link to="/shop" className="btn btn-primary mt-8">
          <span>Start shopping</span>
        </Link>
      </div>
    );
  }

  return (
    <ul className="border-t border-ink-line">
      {list.map((order) => (
        <li key={order._id} className="border-b border-ink-line">
          <Link
            to={`/order/${order._id}`}
            className="group grid grid-cols-2 items-center gap-4 py-6 sm:grid-cols-5"
          >
            <span className="font-mono text-micro uppercase text-ink-faint">
              #{String(order._id).slice(-8).toUpperCase()}
            </span>
            <span className="text-sm text-ink-muted">{formatDate(order.createdAt)}</span>
            <span className="text-sm text-ink-muted">
              {(order.orderItems || []).length} item
              {(order.orderItems || []).length === 1 ? "" : "s"}
            </span>
            <span
              className={`justify-self-start rounded-pill px-3 py-1 font-mono text-micro uppercase ${
                order.isDelivered
                  ? "bg-paper-deep text-ink-muted"
                  : order.isPaid
                    ? "bg-ink text-paper"
                    : "bg-accent-soft text-accent"
              }`}
            >
              {order.isDelivered ? "Delivered" : order.isPaid ? "Paid" : "Pending"}
            </span>
            <span className="justify-self-end text-sm tabular-nums transition-transform duration-500
              ease-smooth group-hover:-translate-x-1">
              {formatKD(toNumber(order.totalPrice))}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const DETAIL_FIELDS = [
  { key: "name", label: "Full name", type: "text", autoComplete: "name" },
  { key: "email", label: "Email", type: "email", autoComplete: "email" },
  { key: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
];

/**
 * Mounted only while editing, so it always seeds from the current `userInfo` —
 * and abandoning an edit leaves no half-typed values behind to reappear the
 * next time the form opens.
 */
function DetailsForm({ onDone }) {
  const dispatch = useDispatch();
  const userInfo = useSelector((state) => state.auth.userInfo);
  const [updateUser, { isLoading }] = useUpdateUserMutation();
  const [form, setForm] = useState({
    name: userInfo?.name || "",
    email: userInfo?.email || "",
    phone: userInfo?.phone || "",
  });

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    try {
      const updated = await updateUser(form).unwrap();
      // Merged rather than replaced: the endpoint echoes back only the profile
      // fields, so assigning it wholesale would drop anything else sign-in put
      // on the session. Without this the read view below would keep showing the
      // old values until the next reload.
      dispatch(setUserInfo({ ...userInfo, ...updated }));
      toast.success("Your details are up to date");
      onDone();
    } catch (error) {
      toast.error(error?.data?.message || "We could not save those changes");
    }
  };

  return (
    <form onSubmit={submit} className="max-w-lg">
      <div className="grid gap-5">
        {DETAIL_FIELDS.map((field) => (
          <div key={field.key}>
            <label htmlFor={field.key} className="field-label">
              {field.label}
            </label>
            <input
              id={field.key}
              type={field.type}
              autoComplete={field.autoComplete}
              value={form[field.key]}
              onChange={set(field.key)}
              className="field"
            />
          </div>
        ))}
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={isLoading} className="btn btn-primary">
          <span className="flex items-center gap-2">
            {isLoading ? <Spinner className="h-4 w-4" /> : null}
            Save changes
          </span>
        </button>
        <button type="button" onClick={onDone} disabled={isLoading} className="btn btn-ghost">
          <span>Cancel</span>
        </button>
      </div>
    </form>
  );
}

function DetailsTab() {
  const userInfo = useSelector((state) => state.auth.userInfo);
  const [editing, setEditing] = useState(false);

  return (
    <div className="max-w-lg py-8">
      <div className="flex items-start justify-between gap-6">
        <p className="max-w-prose text-sm text-ink-muted">
          The name and contact details we use for your orders.
        </p>
        {editing ? null : <EditButton onClick={() => setEditing(true)} />}
      </div>

      <div className="mt-6">
        {editing ? (
          <DetailsForm onDone={() => setEditing(false)} />
        ) : (
          <DetailList
            rows={DETAIL_FIELDS.map((field) => [field.label, userInfo?.[field.key]])}
          />
        )}
      </div>
    </div>
  );
}

function AddressTab() {
  const userInfo = useSelector((state) => state.auth.userInfo);
  const { data: address, isLoading } = useGetAddressQuery(userInfo?._id, { skip: !userInfo?._id });
  const [editing, setEditing] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 py-10 text-sm text-ink-muted">
        <Spinner className="h-4 w-4" /> Loading your address…
      </div>
    );
  }

  // With nothing on file there is no resting state to show, so the form is the
  // whole tab and cancelling it would leave a blank panel — hence no Cancel.
  const showForm = editing || !address;

  return (
    <div className="py-8">
      <div className="flex items-start justify-between gap-6">
        <p className="max-w-prose text-sm text-ink-muted">
          {address
            ? "We keep one delivery address per account. Update it here and every future order will use the new one."
            : "We do not have an address for you yet. Add one and every future order will use it."}
        </p>
        {showForm ? null : <EditButton onClick={() => setEditing(true)} />}
      </div>

      <div className="mt-6">
        {showForm ? (
          <AddressForm
            address={address}
            onSaved={() => setEditing(false)}
            onCancel={address ? () => setEditing(false) : undefined}
          />
        ) : (
          <DetailList
            className="max-w-2xl"
            rows={[
              ["Governorate", address.governorate],
              ["City", address.city],
              ["Block", address.block],
              ["Street", address.street],
              ["House", address.house],
            ]}
          />
        )}
      </div>
    </div>
  );
}

export default function Profile() {
  const [tab, setTab] = useState("orders");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userInfo = useSelector((state) => state.auth.userInfo);
  const [logoutRequest] = useLogoutMutation();

  const signOut = async () => {
    try {
      await logoutRequest().unwrap();
    } catch {
      // The cookie may already be gone server-side. Either way the local
      // session must be cleared, so this is not worth surfacing.
    }
    dispatch(logoutAction());
    // Otherwise the next customer to sign in on this device briefly sees the
    // previous one's cached orders.
    dispatch(apiSlice.util.resetApiState());
    navigate("/", { replace: true });
  };

  return (
    <Transition>
      <main>
        <PageHeader
          eyebrow="Your account"
          title={userInfo?.name ? `Hello, ${userInfo.name.split(" ")[0]}.` : "Your account."}
        >
          <Reveal delay={0.4} className="mt-8">
            <button type="button" onClick={signOut} className="link-wipe text-sm text-ink-muted">
              Sign out
            </button>
          </Reveal>
        </PageHeader>

        <section className="shell pb-section">
          <div className="flex gap-2 border-b border-ink-line pb-4">
            {TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                aria-current={tab === item.key}
                className={`rounded-pill px-4 py-2 text-sm transition-colors duration-300 ${
                  tab === item.key
                    ? "bg-ink text-paper"
                    : "text-ink-muted hover:bg-paper-deep hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === "orders" ? <OrdersTab /> : null}
          {tab === "details" ? <DetailsTab /> : null}
          {tab === "address" ? <AddressTab /> : null}
        </section>
      </main>
    </Transition>
  );
}
