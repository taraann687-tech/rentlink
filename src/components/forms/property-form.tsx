"use client";

import * as React from "react";
import Image from "next/image";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  ImagePlus,
  Loader2,
  MapPin,
  Save,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { FieldError, FormAlert } from "@/components/form-parts";
import { createPropertyAction, updatePropertyAction } from "@/server/actions/properties";
import { idleState } from "@/lib/action-state";
import {
  AMENITIES,
  AVAILABILITY_STATUSES,
  PARKING_OPTIONS,
  TOWNS,
  WATER_OPTIONS,
} from "@/lib/constants";
import { formatKes } from "@/lib/utils";

export type PropertyFormValues = {
  id?: string;
  title: string;
  description: string;
  rent: string;
  depositMonths: string;
  propertyType: string;
  bedrooms: string;
  bathrooms: string;
  town: string;
  estate: string;
  address: string;
  latitude: string;
  longitude: string;
  showExactLocation: boolean;
  water: string;
  electricity: string;
  parking: string;
  security: string;
  contactName: string;
  contactPhone: string;
  availableFrom: string;
  status: string;
  amenities: string[];
  images: Array<{ id: string; url: string }>;
};

const MAX_PHOTOS = 8;

function SubmitBar({ mode }: { mode: "create" | "edit" }) {
  const { pending } = useFormStatus();
  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-6 flex items-center justify-between gap-3 border-t border-line bg-white/95 px-5 py-3.5 backdrop-blur sm:-mx-6 sm:px-6">
      <p className="hidden text-[11.5px] text-slate-500 sm:block">
        {mode === "create"
          ? "New listings are reviewed by our team before going live."
          : "Changes are saved immediately."}
      </p>
      <Button type="submit" disabled={pending} className="ml-auto" size="lg">
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Saving…
          </>
        ) : (
          <>
            <Save className="size-4" />
            {mode === "create" ? "Submit listing" : "Save changes"}
          </>
        )}
      </Button>
    </div>
  );
}

export function PropertyForm({
  mode,
  categories,
  values,
}: {
  mode: "create" | "edit";
  categories: Array<{ slug: string; name: string }>;
  values: PropertyFormValues;
}) {
  const action = mode === "create" ? createPropertyAction : updatePropertyAction;
  const [state, formAction] = useActionState(action, idleState);

  const [previews, setPreviews] = React.useState<Array<{ name: string; url: string }>>([]);
  const [retained, setRetained] = React.useState(values.images.map((image) => image.id));
  const [rent, setRent] = React.useState(values.rent);
  const [town, setTown] = React.useState(values.town);
  const [lat, setLat] = React.useState(values.latitude);
  const [lng, setLng] = React.useState(values.longitude);

  const onFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, MAX_PHOTOS);
    previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    setPreviews(files.map((file) => ({ name: file.name, url: URL.createObjectURL(file) })));
  };

  const useTownCentre = () => {
    const centre = TOWNS.find((entry) => entry.name === town);
    if (!centre) return;
    setLat(String(centre.lat));
    setLng(String(centre.lng));
  };

  React.useEffect(() => {
    if (state.status === "error" && state.message) toast.error(state.message);
    if (state.status === "success" && state.message) toast.success(state.message);
  }, [state]);

  return (
    <form action={formAction} className="space-y-5" encType="multipart/form-data">
      {values.id ? <input type="hidden" name="propertyId" value={values.id} /> : null}
      {retained.map((id) => (
        <input key={id} type="hidden" name="retainedImageIds" value={id} />
      ))}

      <FormAlert state={state} />

      <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <h2 className="font-display text-base font-semibold text-ink">Property details</h2>
        <p className="mt-0.5 text-[12.5px] text-slate-500">
          Write clear, honest descriptions. Tenants trust listings that match reality.
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <Label htmlFor="title">Listing title</Label>
            <Input
              id="title"
              name="title"
              defaultValue={values.title}
              placeholder="e.g. Spacious 2-bedroom apartment in Kamakis, Ruiru"
              className="mt-1.5"
              required
              maxLength={120}
              invalid={Boolean(state.fieldErrors?.title)}
            />
            <FieldError message={state.fieldErrors?.title} />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              rows={7}
              defaultValue={values.description}
              className="mt-1.5"
              placeholder="Describe the house, the compound, water and electricity, nearby amenities, and what makes it a good home."
              required
              minLength={40}
              invalid={Boolean(state.fieldErrors?.description)}
            />
            <FieldError message={state.fieldErrors?.description} />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="rent">Monthly rent (KSh)</Label>
              <Input
                id="rent"
                name="rent"
                type="number"
                inputMode="numeric"
                min={1000}
                step={500}
                defaultValue={values.rent}
                onChange={(event) => setRent(event.target.value)}
                className="mt-1.5"
                required
                invalid={Boolean(state.fieldErrors?.rent)}
              />
              <FieldError message={state.fieldErrors?.rent} />
              {rent ? (
                <p className="mt-1 text-[11px] text-slate-400">{formatKes(Number(rent))} per month</p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="depositMonths">Deposit (months)</Label>
              <Select
                id="depositMonths"
                name="depositMonths"
                defaultValue={values.depositMonths}
                className="mt-1.5"
                options={[
                  { value: "0", label: "No deposit" },
                  { value: "1", label: "1 month" },
                  { value: "2", label: "2 months" },
                  { value: "3", label: "3 months" },
                ]}
              />
            </div>
            <div>
              <Label htmlFor="propertyType">Property type</Label>
              <Select
                id="propertyType"
                name="propertyType"
                defaultValue={values.propertyType}
                className="mt-1.5"
                required
                options={categories.map((category) => ({
                  value: category.slug,
                  label: category.name,
                }))}
              />
              <FieldError message={state.fieldErrors?.propertyType} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="bedrooms">Bedrooms</Label>
              <Select
                id="bedrooms"
                name="bedrooms"
                defaultValue={values.bedrooms}
                className="mt-1.5"
                options={[0, 1, 2, 3, 4, 5, 6].map((value) => ({
                  value: String(value),
                  label: value === 0 ? "None (bedsitter/studio)" : String(value),
                }))}
              />
            </div>
            <div>
              <Label htmlFor="bathrooms">Bathrooms</Label>
              <Select
                id="bathrooms"
                name="bathrooms"
                defaultValue={values.bathrooms}
                className="mt-1.5"
                options={[1, 2, 3, 4, 5].map((value) => ({
                  value: String(value),
                  label: String(value),
                }))}
              />
            </div>
            <div>
              <Label htmlFor="status">Availability</Label>
              <Select
                id="status"
                name="status"
                defaultValue={values.status}
                className="mt-1.5"
                options={AVAILABILITY_STATUSES.map((status) => ({
                  value: status.value,
                  label: status.label,
                }))}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <h2 className="font-display text-base font-semibold text-ink">Location</h2>
        <p className="mt-0.5 text-[12.5px] text-slate-500">
          The exact address is never published unless you choose to share it.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="town">Town</Label>
            <Select
              id="town"
              name="town"
              defaultValue={values.town}
              onChange={(event) => setTown(event.target.value)}
              className="mt-1.5"
              required
              options={TOWNS.map((entry) => ({ value: entry.name, label: entry.name }))}
            />
            <FieldError message={state.fieldErrors?.town} />
          </div>
          <div>
            <Label htmlFor="estate">Estate / neighbourhood</Label>
            <Input
              id="estate"
              name="estate"
              defaultValue={values.estate}
              placeholder="e.g. Kahawa Sukari"
              className="mt-1.5"
            />
          </div>
        </div>

        <div className="mt-4">
          <Label htmlFor="address">Street / landmark (private by default)</Label>
          <Input
            id="address"
            name="address"
            defaultValue={values.address}
            placeholder="e.g. Off Eastern Bypass, near Kamakis Shopping Centre"
            className="mt-1.5"
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="latitude">Latitude</Label>
            <Input
              id="latitude"
              name="latitude"
              value={lat}
              onChange={(event) => setLat(event.target.value)}
              placeholder="-1.1466"
              className="mt-1.5"
              inputMode="decimal"
            />
            <FieldError message={state.fieldErrors?.latitude} />
          </div>
          <div>
            <Label htmlFor="longitude">Longitude</Label>
            <Input
              id="longitude"
              name="longitude"
              value={lng}
              onChange={(event) => setLng(event.target.value)}
              placeholder="36.9645"
              className="mt-1.5"
              inputMode="decimal"
            />
            <FieldError message={state.fieldErrors?.longitude} />
          </div>
          <div className="flex items-end">
            <Button type="button" variant="outline" className="w-full" onClick={useTownCentre}>
              <MapPin className="size-4" /> Use town centre
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <Checkbox
            name="showExactLocation"
            defaultChecked={values.showExactLocation}
            label="Show the exact map pin publicly"
            description="Leave unchecked to show an approximate neighbourhood pin instead. Recommended for occupied homes."
          />
        </div>
      </section>

      {/* Utilities */}
      <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <h2 className="font-display text-base font-semibold text-ink">Utilities & security</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="water">Water</Label>
            <Select
              id="water"
              name="water"
              defaultValue={values.water}
              className="mt-1.5"
              options={WATER_OPTIONS.map((option) => ({ value: option, label: option }))}
            />
          </div>
          <div>
            <Label htmlFor="electricity">Electricity</Label>
            <Input
              id="electricity"
              name="electricity"
              defaultValue={values.electricity}
              placeholder="Available / prepaid / generator backup"
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="parking">Parking</Label>
            <Select
              id="parking"
              name="parking"
              defaultValue={values.parking}
              className="mt-1.5"
              options={PARKING_OPTIONS.map((option) => ({ value: option, label: option }))}
            />
          </div>
          <div>
            <Label htmlFor="security">Security</Label>
            <Input
              id="security"
              name="security"
              defaultValue={values.security}
              placeholder="e.g. 24-hour guard, electric fence, CCTV"
              className="mt-1.5"
            />
          </div>
        </div>

        <div className="mt-5">
          <span className="field-label">Amenities</span>
          <div className="scrollbar-thin grid max-h-64 grid-cols-2 gap-2.5 overflow-y-auto rounded-xl border border-line bg-canvas/60 p-3 sm:grid-cols-3">
            {AMENITIES.map((amenity) => (
              <Checkbox
                key={amenity}
                name="amenities"
                value={amenity}
                label={amenity}
                defaultChecked={values.amenities.includes(amenity)}
              />
            ))}
          </div>
        </div>

        <div className="mt-4">
          <Label htmlFor="availableFrom">Available from (optional)</Label>
          <Input
            id="availableFrom"
            name="availableFrom"
            type="date"
            defaultValue={values.availableFrom}
            className="mt-1.5 max-w-xs"
          />
        </div>
      </section>

      {/* Photos */}
      <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <h2 className="font-display text-base font-semibold text-ink">Photos</h2>
        <p className="mt-0.5 text-[12.5px] text-slate-500">
          Add up to {MAX_PHOTOS} clear photos. JPG, PNG or WebP, maximum 5MB each. The first photo
          becomes the cover image.
        </p>

        {values.images.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-[12px] font-medium text-slate-600">Current photos</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {values.images.map((image) => {
                const kept = retained.includes(image.id);
                return (
                  <div
                    key={image.id}
                    className={`relative aspect-square overflow-hidden rounded-xl border ${
                      kept ? "border-line" : "border-red-200 opacity-40"
                    }`}
                  >
                    <Image src={image.url} alt="" fill sizes="120px" className="object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setRetained((current) =>
                          current.includes(image.id)
                            ? current.filter((id) => id !== image.id)
                            : [...current, image.id],
                        )
                      }
                      className={`absolute right-1 top-1 grid size-6 place-items-center rounded-md text-white shadow-sm ${
                        kept ? "bg-ink/70 hover:bg-red-600" : "bg-brand"
                      }`}
                      aria-label={kept ? "Remove photo" : "Restore photo"}
                    >
                      {kept ? <Trash2 className="size-3" /> : <UploadCloud className="size-3" />}
                    </button>
                  </div>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">
              Removed photos are deleted when you save.
            </p>
          </div>
        )}

        <div className="mt-4">
          <label
            htmlFor="images"
            className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-300 bg-canvas/50 px-4 py-8 text-center transition hover:border-brand/40 hover:bg-brand-50/40"
          >
            <ImagePlus className="size-6 text-brand" />
            <span className="text-[13px] font-semibold text-ink">
              Click to upload photos
            </span>
            <span className="text-[11px] text-slate-400">
              At least one photo is required for new listings
            </span>
            <input
              id="images"
              name="images"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              className="sr-only"
              onChange={onFiles}
            />
          </label>
          <FieldError message={state.fieldErrors?.images} />

          {previews.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {previews.map((preview) => (
                <div
                  key={preview.url}
                  className="relative aspect-square overflow-hidden rounded-xl border border-line"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview.url} alt={preview.name} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Contact */}
      <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <h2 className="font-display text-base font-semibold text-ink">Contact details</h2>
        <p className="mt-0.5 text-[12.5px] text-slate-500">
          Shown to tenants on this listing. Use a number you actually answer.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="contactName">Contact name</Label>
            <Input
              id="contactName"
              name="contactName"
              defaultValue={values.contactName}
              className="mt-1.5"
              required
              invalid={Boolean(state.fieldErrors?.contactName)}
            />
            <FieldError message={state.fieldErrors?.contactName} />
          </div>
          <div>
            <Label htmlFor="contactPhone">Contact phone</Label>
            <Input
              id="contactPhone"
              name="contactPhone"
              type="tel"
              defaultValue={values.contactPhone}
              placeholder="0712 345 678"
              className="mt-1.5"
              required
              invalid={Boolean(state.fieldErrors?.contactPhone)}
            />
            <FieldError message={state.fieldErrors?.contactPhone} />
          </div>
        </div>
      </section>

      <SubmitBar mode={mode} />
    </form>
  );
}
