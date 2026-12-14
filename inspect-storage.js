/* Compatibility layer. field-reliability.js installs the durable implementation. */
window.InspectStorage=window.InspectStorage||{save:function(db){localStorage.setItem('apaInspectV6',JSON.stringify(db))},hydrate:function(){}};
