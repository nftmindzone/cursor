"use client";

import Form from "next/form";

type Props = {
  defaultQuery?: string;
  autofocus?: boolean;
};

export function SearchForm({ defaultQuery = "", autofocus }: Props) {
  return (
    <Form action="/" className="search-form" scroll={false}>
      <label htmlFor="q" className="sr-only">
        Search movies
      </label>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={defaultQuery}
        placeholder="Search titles…"
        autoFocus={autofocus}
        className="search-input"
        autoComplete="off"
      />
      <button type="submit" className="btn btn-primary">
        Search
      </button>
    </Form>
  );
}
