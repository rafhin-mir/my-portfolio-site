// Changes on every build; appended as ?v= to CSS/JS URLs so a deploy never
// pairs new HTML with a cached old stylesheet or script.
export default Date.now().toString(36);
