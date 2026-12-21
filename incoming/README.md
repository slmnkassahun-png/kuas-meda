# incoming

Drop a new data workbook here (GitHub website: **Add file → Upload files**, or copy it in with GitHub Desktop and push).

- A match tracker workbook (sheets named "week 1", "week 2", ...) updates matches, standings and scorers.
- A players workbook (one sheet per club with Position / Match-min played / Card / Goal columns) updates the squads.

The "Update data" workflow reads the file, checks the data, publishes the site and removes the file from this folder.
If something is wrong it stops with a red mark in the Actions tab and publishes nothing.
