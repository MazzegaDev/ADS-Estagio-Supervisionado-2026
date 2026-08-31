---
name: entity-getters-setters
description: "Use when: generating getters and setters for entity classes with private properties. Automatically creates accessor methods following the project's naming convention and pattern."
applyTo: "**/entities/**/*.js"
---

# Entity Getters and Setters Generator

## Purpose
Generate getter and setter methods automatically for JavaScript entity classes that use private properties with the `#` prefix.

## Pattern to Follow

### Private Property Format
```javascript
#propertyName;  // or #prefix_propertyName (following naming convention)
```

### Getter/Setter Template
```javascript
get propertyName() {
    return this.#propertyName;
}
set propertyName(propertyName) {
    this.#propertyName = propertyName;
}
```

## Naming Conventions Used in This Project

| Entity | Prefix | Example |
|--------|--------|---------|
| Usuario | `usu_` | `#usu_id`, `#usu_email`, `#usu_senha`, `#usu_perfil` |
| Paciente | `pac_` | `#pac_id`, `#pac_nome`, `#pac_cpf`, `#pac_dataNascimento` |
| Profissional | `pro_` | `#pro_id`, `#pro_nome`, `#pro_cpf`, `#pro_especialidade` |
| Serviço | `serv_` | `#serv_id`, `#serv_nome`, `#serv_duracao`, `#serv_valor` |
| Insumo | `ins_` | `#ins_id`, `#ins_nome`, `#ins_quantidade` |
| Medicamento | `med_` | `#med_id`, `#med_nome`, `#med_principioAtivo` |

## Instructions for Generation

When asked to generate getters and setters for an entity class:

1. **Identify all private properties** in the class (those starting with `#`)
2. **Extract the property name** (remove the `#` prefix)
3. **Create getter method**:
   - Use `get propertyName()` 
   - Return `this.#propertyName`
4. **Create setter method**:
   - Use `set propertyName(value)`
   - Assign `this.#propertyName = value`
5. **Maintain spacing**: Add one blank line between getter/setter pairs
6. **Preserve constructor**: Never modify the constructor
7. **Place methods after constructor**: Add all getters/setters after the constructor definition

## Quick Command

When you see an entity class without getters/setters, ask Copilot:

```
Gere o restante dos getters e setters seguindo o padrão do codigo
```

Or in English:

```
Generate the remaining getters and setters following the code pattern
```

## Example

**Before:**
```javascript
export default class UsuarioEntity extends Base {
    #usu_id;
    #usu_email;
    #usu_senha;

    constructor(usu_id, usu_email, usu_senha) {
        super();
        this.#usu_id = usu_id;
        this.#usu_email = usu_email;
        this.#usu_senha = usu_senha;
    }
}
```

**After:**
```javascript
export default class UsuarioEntity extends Base {
    #usu_id;
    #usu_email;
    #usu_senha;

    constructor(usu_id, usu_email, usu_senha) {
        super();
        this.#usu_id = usu_id;
        this.#usu_email = usu_email;
        this.#usu_senha = usu_senha;
    }

    get usu_id() {
        return this.#usu_id;
    }
    set usu_id(usu_id) {
        this.#usu_id = usu_id;
    }

    get usu_email() {
        return this.#usu_email;
    }
    set usu_email(usu_email) {
        this.#usu_email = usu_email;
    }

    get usu_senha() {
        return this.#usu_senha;
    }
    set usu_senha(usu_senha) {
        this.#usu_senha = usu_senha;
    }
}
```

## Notes

- Use **tab indentation** to match the existing code style
- The `super()` call in constructor must be preserved
- Foreign key properties (like `#usu_id` in ProfissionalEntity) should also receive getters/setters
- One getter and one setter per property, in order
