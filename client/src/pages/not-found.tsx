import { Link } from "wouter";
import { Globe } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-paper">
      <div className="text-center space-y-4">
        <Globe className="w-16 h-16 mx-auto text-leather opacity-40" />
        <h1 className="text-3xl font-heading font-bold text-leather">Lost in the Void</h1>
        <p className="font-body text-ink-light">This world doesn't seem to exist... yet.</p>
        <Link href="/">
          <button className="mt-4 px-6 py-2 bg-leather text-paper font-heading font-bold rounded-md hover:bg-leather-light transition-colors cursor-pointer">
            Return to Atlas
          </button>
        </Link>
      </div>
    </div>
  );
}
