// src/core/BaseController.js

export default class BaseController {
  constructor(model) {
    this.model = model;
    this.populateFields = this.detectRelations(model.schema);
  }

  // 🔎 Détection récursive des relations
  detectRelations(schema, prefix = '') {
    let relations = [];

    schema.eachPath((path, schemaType) => {
      const fullPath = prefix ? `${prefix}.${path}` : path;

      // Relation simple
      if (schemaType.options?.ref) {
        relations.push(fullPath);
      }

      // Tableau de références
      if (
        schemaType.instance === 'Array' &&
        schemaType.caster?.options?.ref
      ) {
        relations.push(fullPath);
      }

      // Sous-document
      if (schemaType.schema) {
        relations = relations.concat(
          this.detectRelations(schemaType.schema, fullPath)
        );
      }
    });

    return relations;
  }

  // 🧠 Apply population
  applyPopulation(query, req) {
    const populate = req.query.populate !== 'false';

    if (!populate || this.populateFields.length === 0) {
      return query;
    }

    this.populateFields.forEach(field => {
      query.populate(field);
    });

    return query;
  }

  // 📦 Schema metadata pour frontend dynamique
  getSchemaInfo = (req, res) => {

    const parseSchema = (schema) => {
      const fields = {};

      schema.eachPath((path, schemaType) => {

        if (path === '__v') return;

        // RELATION
        if (schemaType.options?.ref) {
          fields[path] = {
            type: 'relation',
            ref: schemaType.options.ref
          };
          return;
        }

        // ENUM
        if (schemaType.options?.enum) {
          fields[path] = {
            type: 'enum',
            values: schemaType.options.enum
          };
          return;
        }

        // ARRAY
        if (schemaType.instance === 'Array') {
          if (schemaType.schema) {
            fields[path] = {
              type: 'array-nested',
              fields: parseSchema(schemaType.schema)
            };
          } else {
            const casterType = schemaType.caster ? schemaType.caster.instance.toLowerCase() : 'mixed';
            fields[path] = {
              type: 'array-primitive',
              of: casterType
            };
          }
        }


        // NESTED OBJECT
        if (schemaType.schema) {
          fields[path] = {
            type: 'nested',
            fields: parseSchema(schemaType.schema)
          };
          return;
        }

        // PRIMITIFS
        fields[path] = {
          type: schemaType.instance.toLowerCase()
        };
      });

      return fields;
    };

    res.json(parseSchema(this.model.schema));
  };


  getAll = async (req, res) => {
    try {
      let query = this.model.find();
      query = this.applyPopulation(query, req);
      const data = await query;
      res.json(data);
    } catch (err) {
      res.status(500).json(err.message);
    }
  };

  getById = async (req, res) => {
    try {
      let query = this.model.findById(req.params.id);
      query = this.applyPopulation(query, req);
      const data = await query;
      res.json(data);
    } catch (err) {
      res.status(500).json(err.message);
    }
  };


  getOne = async (req, res) => {
    try {
      const item = await this.model.findById(req.params.id);
      res.json(item);
    } catch (e) {
      res.status(404).json({ error: 'Not found' });
    }
  };

  create = async (req, res) => {
    try {
      const item = await this.model.create(req.body);
      res.status(201).json(item);
    } catch (e) {
      res.status(400).json(e.message);
    }
  };

  update = async (req, res) => {
    try {
      const item = await this.model.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );
      res.json(item);
    } catch (e) {
      res.status(400).json(e.message);
    }
  };

  delete = async (req, res) => {
    try {
      await this.model.findByIdAndDelete(req.params.id);
      res.json({ message: 'Deleted' });
    } catch (e) {
      res.status(400).json(e.message);
    }
  };
}
