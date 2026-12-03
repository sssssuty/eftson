function matchingRules(rules, page) {
  const matches = [];
  for (const rule of rules) {
    if (rule.type === CSSRule.STYLE_RULE) {
      // Match interaction rules even when the exported controls are idle.
      const selector = rule.selectorText.replace(/:(?:hover|active|focus(?:-visible|-within)?|user-invalid)\b/g, ':where(*)');
      if ([...page.querySelectorAll(selector)].some((element) => element !== page.body)) matches.push(rule);
    } else if (rule.type === CSSRule.MEDIA_RULE || rule.type === CSSRule.SUPPORTS_RULE) {
      const children = matchingRules(rule.cssRules, page);
      if (children.length) matches.push({ rule, children });
    } else if (rule.type === CSSRule.FONT_FACE_RULE || rule.type === CSSRule.KEYFRAMES_RULE) {
      matches.push(rule);
    }
  }
  return matches;
}

export function popupExportCss(source, page) {
  const stylesheet = new CSSStyleSheet();
  stylesheet.replaceSync(source);
  const rules = matchingRules(stylesheet.cssRules, page);
  const used = new Set();
  const definitions = new Map();
  const animations = new Set();
  const declarations = page.createElement('div').style;

  function includeVariables(value, names) {
    for (const [, name] of value.matchAll(/var\(\s*(--[\w-]+)/g)) names.add(name);
  }

  function collect(rules) {
    for (const rule of rules) {
      if (rule.children) {
        collect(rule.children);
      } else if (rule.type === CSSRule.STYLE_RULE) {
        declarations.cssText = rule.style.cssText;
        for (const property of rule.style) {
          if (!property.startsWith('--')) continue;
          if (!definitions.has(property)) definitions.set(property, new Set());
          includeVariables(rule.style.getPropertyValue(property), definitions.get(property));
          declarations.removeProperty(property);
        }
        includeVariables(declarations.cssText, used);
        const animationNames = rule.style.getPropertyValue('animation-name');
        for (const name of animationNames.split(',')) animations.add(name.trim());
      }
    }
  }

  collect(rules);
  for (const element of page.querySelectorAll('[style]')) includeVariables(element.style.cssText, used);
  for (const name of used) {
    for (const dependency of definitions.get(name) ?? []) used.add(dependency);
  }

  function serialize(rules) {
    return rules.flatMap((rule) => {
      if (rule.children) {
        const children = serialize(rule.children);
        const directive = rule.rule.type === CSSRule.MEDIA_RULE ? '@media' : '@supports';
        return children.length ? [`${directive} ${rule.rule.conditionText} {\n${children.join('\n')}\n}`] : [];
      }
      if (rule.type === CSSRule.KEYFRAMES_RULE && !animations.has(rule.name)) return [];
      if (rule.type !== CSSRule.STYLE_RULE) return [rule.cssText];

      declarations.cssText = rule.style.cssText;
      for (const name of rule.style) {
        if (name.startsWith('--') && !used.has(name)) declarations.removeProperty(name);
      }
      return declarations.length ? [`${rule.selectorText} { ${declarations.cssText} }`] : [];
    });
  }

  return serialize(rules).join('\n');
}
