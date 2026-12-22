package com.taskorbit.service;

import com.taskorbit.integration.repository.IterationRepository;
import com.taskorbit.model.IterationModel.Iteration;
import com.taskorbit.model.IterationModel.IterationRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class IterationService {

    private final IterationRepository iterationRepository;

    public IterationService(IterationRepository iterationRepository) {
        this.iterationRepository = iterationRepository;
    }

    public List<Iteration> getAllIterations() {
        return iterationRepository.findAll();
    }

    public Iteration createIteration(IterationRequest request) {
        validate(request);

        Iteration iteration = new Iteration(
                0L,
                request.name().trim(),
                request.startDate(),
                request.endDate(),
                request.description() == null ? "" : request.description().trim());
        return iterationRepository.save(iteration);
    }

    public Iteration updateIteration(long id, IterationRequest request) {
        validate(request);

        iterationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Iteration not found"));

        Iteration updated = new Iteration(
                id,
                request.name().trim(),
                request.startDate(),
                request.endDate(),
                request.description() == null ? "" : request.description().trim());
        return iterationRepository.save(updated);
    }

    private void validate(IterationRequest request) {
        if (request == null || request.name() == null || request.name().isBlank()) {
            throw new IllegalArgumentException("Enter a sprint folder name.");
        }
        if (request.startDate() == null || request.endDate() == null) {
            throw new IllegalArgumentException("Choose both a start date and an end date.");
        }
        if (request.endDate().isBefore(request.startDate())) {
            throw new IllegalArgumentException("End date must be on or after start date.");
        }
    }
}