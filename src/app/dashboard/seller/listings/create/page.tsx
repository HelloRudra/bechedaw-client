import ListingForm from "@/components/ListingForm";

export default function CreateListingPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold text-navy">Create Listing</h1>
      <p className="mb-6 mt-1 text-charcoal">Describe what you are selling. Good photos sell faster.</p>
      <ListingForm mode="create" />
    </div>
  );
}