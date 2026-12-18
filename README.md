# DeForm

DeForm is an open-source form builder built with Next.js, React, Prisma, and MongoDB. Add fields by dragging them onto the canvas or selecting them from the field list, edit the form live, and save drafts to your account.

## Getting started

See [docs/SETUP.md](docs/SETUP.md) for MongoDB configuration and local development instructions.

## Form builder

- Drag fields from the field library onto the canvas, or tap a field to add it.
- Reorder fields by dragging their handles.
- Edit labels, placeholders, choice options, and required settings in place.
- Review changes in the live preview and save drafts to MongoDB.
- Publish a form to make a public response link; submissions are validated and stored in MongoDB.
- Review responses in the dashboard and export the latest 500 as CSV.
- Sign in is required to create, save, and publish forms.

## State and performance

The builder uses a reducer-backed normalized state: field data is keyed by stable IDs, with a separate ordered ID list. This avoids rebuilding and renumbering every field record for common edits, and gives drag-and-drop a stable ordering model. The builder currently limits a form to 100 fields. For this expected form size, React's built-in reducer avoids an extra runtime dependency while keeping the state transitions explicit.

## Contributing

Issues and pull requests are welcome. Please describe the problem being solved and include steps to reproduce UI changes. See [docs/SETUP.md](docs/SETUP.md) to run the project locally.

## License

DeForm is released under the [MIT License](LICENSE).
