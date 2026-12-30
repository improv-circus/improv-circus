---
name: create-show-plan
description: Create an Improv Circus show plan for a requested show date from the current Google Docs template and Drive signup workbook.
---

Use the Google Drive, Docs and Sheets skills with the direct Google connector as dan.drew@hotmail.com.

1. Read the latest [template](https://docs.google.com/document/d/1w-LFvY4QMTRfdOqbTiUUBqjQSYv7QkYtFEkdIohXJrY/edit) and [signup workbook](https://drive.google.com/file/d/1XfMdDAYucZjzPU1wIhCVzNo3pJ9XFUIF/view) via Drive. Parse the XLSX fetch output as CSV, accounting for its row index. Match the Date row by full date, resolving omitted years from the scheduled shows. Resolve ambiguity before copying. Read only the matched column beside row labels, ignoring the legend and totals as candidates.
2. In [Improv Circus](https://drive.google.com/drive/folders/1CGDZtxG9uJbG1JMJHuDC80jkSxhWj-C3), check for an existing plan to avoid duplicate retries. Use copy_file on the live template with the folder as parent and title “<Show> Show Plan - <Month D, YYYY>”. Edit only the copy.
3. Fill the heading with show, date and theater. Map other explicit signup details to corresponding template fields. Preserve defaults and unfilled placeholders where information is missing.
4. Under PLAYERS put all Wanna Host names in Ringmaster. If none, list all Can Host names as Ringmaster options. Reserve those names from team slots. Under MUSIC put confirmed musicians in Music as musical director.
5. Alternate Confirmed and remaining Can Host players in sheet order across the team table, including captain seats marked proposed unless assigned. Fill remaining seats with Mebbe players labeled maybe. Exclude blanks and Def No. Report any overflow. Respect explicit assignments.
6. Read the copy for current cell indices. Replace individual placeholder spans in descending index order with deleteContentRange then insertText, preserving cell boundaries and formatting. Reopen and verify roster, roles, date and tables against the signup column. Return the document link and identify provisional choices.
