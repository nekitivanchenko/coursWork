package ru.spring.tracking.application.fithesstrackerapi.specification;

import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Root;

public abstract class BaseSpecification<T> {

    protected static <T> Path<?> getPath(Root<T> root, String attribute, String... additionalAttributes) {
        Path<?> path = root.get(attribute);
        for (String attr : additionalAttributes) {
            path = path.get(attr);
        }
        return path;
    }

    protected static <T> Specification<T> equalIfNotNull(String attribute, Object value, String... additionalAttributes) {
        return (root, query, criteriaBuilder) ->
                value == null ? null : criteriaBuilder.equal(getPath(root, attribute, additionalAttributes), value);
    }

    protected static <T, V extends Comparable<V>> Specification<T> greaterThanOrEqualIfNotNull(
            String attribute, V value, String... additionalAttributes) {
        return (root, query, criteriaBuilder) ->
                value == null ? null : criteriaBuilder.greaterThanOrEqualTo(
                        (Path<V>) getPath(root, attribute, additionalAttributes), value);
    }

    protected static <T, V extends Comparable<V>> Specification<T> lessThanOrEqualIfNotNull(
            String attribute, V value, String... additionalAttributes) {
        return (root, query, criteriaBuilder) ->
                value == null ? null : criteriaBuilder.lessThanOrEqualTo(
                        (Path<V>) getPath(root, attribute, additionalAttributes), value);
    }
}