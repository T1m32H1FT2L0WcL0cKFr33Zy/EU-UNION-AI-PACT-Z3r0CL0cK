
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { BookText } from "lucide-react";

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
      <div className="text-center px-4">
        <h1 className="text-6xl font-bold text-slate-800 dark:text-slate-200 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-slate-700 dark:text-slate-300 mb-6">Seite nicht gefunden</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-8">
          Die gesuchte Seite existiert nicht oder wird noch entwickelt.
        </p>
        <div className="flex flex-col items-center">
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            Diese Funktion wird bald im Genesis Archivsystem verfügbar sein.
          </p>
          <Link to="/">
            <Button className="flex items-center gap-2">
              <BookText className="h-5 w-5" />
              Zurück zur Bibliothek
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
