function migrationFunction(migration, context) {
    const article = migration.editContentType("article");
    const articleSubhead = article.createField("subhead");
    articleSubhead
        .name("Subhead")
        .type("Symbol")
        .localized(true)
        .required(false)
        .validations([])
        .disabled(false)
        .omitted(false)
    article.moveField("subhead").beforeField("bodyCopy")
    article.changeFieldControl("subhead", "builtin", "singleLine")
}
module.exports = migrationFunction;
