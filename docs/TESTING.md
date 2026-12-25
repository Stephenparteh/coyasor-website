# Click-through test checklist

For anyone, no coding needed. Use a test copy of the site (or accept that the test data below will be created
and delete it afterwards). Tick each step. If a step does not behave as written, note the step number and what you saw.

Replace `SITE` with the site address (for example `http://localhost:5173` while developing).

## A. Log in

1. Open `SITE/admin/login`.
2. Enter a wrong password. **Expect:** an error message, you stay on the login page.
3. Enter the admin email and password. **Expect:** the Dashboard, with tiles for Programs, Messages and Applications.

## B. Create a form

4. Click **Forms**, then **New form**.
5. Name it `Test fellowship form`.
6. Click **Add a question**. Type **Short text**, label `Full name`, tick **Required**.
7. Add a question: type **Email**, label `Email address`, tick **Required**.
8. Add a question: type **Dropdown**, label `County`, options on separate lines: `Montserrado`, `Bong`, `Nimba`.
9. Add a question: type **Checkboxes**, label `Interests`, options `Diplomacy`, `Climate`, `Governance`.
10. Add a question: type **Long text**, label `Why do you want to join?`.
11. On the last question click **Move up**. **Expect:** it swaps places with the one above, and the preview at the bottom follows.
12. Click **Save form**. **Expect:** "Saved."
13. Check the **Preview**: the questions look like a normal form, required ones have a `*`.
14. Try saving with a Dropdown that has only one option. **Expect:** an error under that question. Fix it.

## C. Create and publish a program with the form

15. Click **Programs**, then **New program**.
16. Title `Test Fellowship`, a short summary, a description, Status **Open**. Leave the deadline empty.
17. In **Application form** choose `Test fellowship form`. Click **Save**. **Expect:** "Saved."
18. Open `SITE/programs`. **Expect:** the program is listed. Click it.
19. **Expect:** the page shows your form under "Apply".

## D. Apply as a visitor

(Use a private/incognito window so you are not signed in.)

20. On the program page click **Submit application** with everything empty. **Expect:** errors next to the required questions, focus jumps to the first one.
21. Fill in: name `Ama Kollie`, email `ama@example.org`, County `Bong`, tick two interests, a sentence for "Why".
22. Click **Submit application**. **Expect:** a thank-you message replaces the form.
23. In the admin, change the program to **Closed** and reload the public page. **Expect:** "Applications are closed" and no form. Set it back to **Open**.
24. Create another program with **no form** and open it. **Expect:** "Applications are not open yet."

## E. See the application in admin

25. In the admin click **Dashboard**. **Expect:** Applications shows 1 new, and Ama Kollie is under "Latest applications".
26. Click **Applications**. **Expect:** the application is listed with a **New** badge.
27. Use the **Program** and **Status** filters. **Expect:** the list narrows; "Rejected" shows nothing.
28. Open the application. **Expect:** all answers as submitted.
29. Set Status **Shortlisted**, add the note `Call next week`, click **Save**. Go back to the list. **Expect:** status shows Shortlisted.
30. Back in **Forms**, open the form, rename the question `County` to `Home county`, save. Open the application again. **Expect:** it still shows `County` (what the applicant saw).
31. Try to delete the form (Forms list, **Delete**). **Expect:** a message that it has applications, and it stays.

## F. Export to CSV

32. In **Applications**, choose the program in the filter, then click **Export this program as CSV**.
33. Open the downloaded file in Excel or Google Sheets. **Expect:** one row per application, one column per question, accented names display correctly.
34. (Optional) Apply again with the name `=1+1`. **Expect:** the export shows it as text (`'=1+1`), not as a calculation.

## G. Contact message

35. Open `SITE/contact`, fill in the form and send. **Expect:** a success message.
36. In the admin click **Messages**. **Expect:** the message is there, unread. Open it. It becomes read.
37. If email alerts are set up: **Expect:** an email arrives with the sender's name only, not the message text.

## H. Change password

38. Click **Account**. Enter the current password and a new one (at least 12 characters). **Expect:** a success message and you stay signed in.
39. In a second browser that was already signed in, reload the admin. **Expect:** it asks you to sign in again.
40. Sign out, then sign in with the new password.

## I. Team members

41. Click **Team**. **Expect:** the list is empty until you add people (the website shows its built-in team meanwhile). To import the six existing members run `npm run seed:team` once on the server, then reload.
42. Click **Add team member**. Enter a name and role, upload a large photo (a straight-from-the-phone picture is fine), add a Facebook link such as `https://facebook.com/test`, click **Add member**. **Expect:** back at the list with the new person.
43. Click **Move up** on the new person until they are first. Click **Hide** on someone else. **Expect:** the labels change to Shown / Hidden and a message confirms each move.
44. Open `SITE/team`. **Expect:** the new person is first, the hidden person is gone, and a Facebook icon appears only on people who have a link.
45. Try a link like `javascript:alert(1)` in a social field. **Expect:** an error under that field.

## J. Gallery

46. Click **Gallery**, then **Upload photos**, and choose two or three pictures.
47. Click **Add photos** without writing alt text. **Expect:** an error asking for alt text on each photo.
48. Write alt text, set the section to **Diplomacy**, click **Add**. **Expect:** they appear under Diplomacy.
49. Use **Move up**, **Hide** and **Edit** (change the alt text or section) on one photo.
50. Open `SITE/diplomacy` and scroll to Gallery. **Expect:** your photos (not the old ones) in the order you set; a hidden photo is missing. Open `SITE/democracy`: **Expect:** still the original photos.
51. Delete a photo. **Expect:** a confirm step appears first; after confirming it is gone.

## K. Site details

52. Click **Site details**. Change the first phone number, the email, add a Facebook link, and fill in a Bank name and Account number. Change the first Home number. Click **Save site details**. **Expect:** “Saved.”
53. Check the website: the top bar and footer show the new phone and email, the Contact page shows them, the Donate page (Bank tab) shows your bank details while Mobile Money and PayPal keep working, the Home numbers show your number, and a Facebook link appears in the top bar.
54. Enter `not an email` as the email and save. **Expect:** an error under the field and nothing changes on the site.
55. Clear a field (for example the Facebook link) and save. **Expect:** it disappears from the site; clearing the email or a phone puts the built-in value back.

## L. Photos are cleaned

56. Upload any large photo (several MB) as a team photo or program photo. Open the image address from the website in a new tab. **Expect:** it is a smaller picture (at most 1600 pixels wide) and downloads quickly. Uploading a file that is not a photo (a PDF renamed to `.jpg`) **Expect:** a clear error.

## M. Phone-sized screen

57. Make the browser window narrow (or use a phone). **Expect:** the left menu becomes a top bar with a **Menu** button. Open it with the keyboard: Tab stays inside the menu, **Escape** closes it and returns to the Menu button. Tables turn into stacked rows with labels.

## N. Clean up

58. Delete the test application, then the test form, then the test programs (delete the application first: forms and programs that have applications cannot be deleted).
59. Delete the test contact message, the test team member and the test gallery photos.
